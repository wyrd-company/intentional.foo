---
title: Sign Windows programs
description: Sign the Windows programs in your GitHub Release with Azure Artifact Signing, with no certificate or key stored in GitHub.
kind: how-to
order: 7
early-preview: true
---

Windows warns people about a program that no known publisher signed. The release chain can sign the programs of your Windows builds with Azure Artifact Signing, which was called Trusted Signing. `build.yml` signs them before any other job reads them, so `SHA256SUMS`, build attestations and your Scoop, WinGet, Chocolatey and npm packages are all made from the signed files. `smoke.yml` then checks every signature on Windows before anything is published.

You need:

- the `github-release` target with at least one Windows build;
- an Azure subscription;
- a public repository, or a private or internal one on GitHub Pro, Team or Enterprise. The signing job depends on an environment with a tag rule and variables of its own, which GitHub Free offers only in public repositories. A private repository on GitHub Free cannot sign this way, even when it uses service approval.

## Set up Azure

1. [Create an Artifact Signing account and a certificate profile](https://learn.microsoft.com/en-us/azure/artifact-signing/quickstart). Choose the profile type **Public Trust**. Windows does not trust a **Public Trust Test** or **Private Trust** profile by default, so the release's signature checks refuse one and stop the release. See [Microsoft's trust models](https://learn.microsoft.com/en-us/azure/artifact-signing/concept-trust-models). Microsoft validates your identity before it issues the profile, which can take days. Note the account's name, its **Account URI** and the profile's name.
2. Register an application in Microsoft Entra ID, or create a user-assigned managed identity. Note its client ID and its tenant ID, and your subscription ID.
3. On the certificate profile, and nowhere wider, give that identity the role **Artifact Signing Certificate Profile Signer**. Some tenants still list it as **Trusted Signing Certificate Profile Signer**.

## Create the GitHub environment

Only a job in this environment can sign, so nothing else may use it.

1. In your repository, go to **Settings** → **Environments** and create `windows-signing`.
2. Add no required reviewers. A review would hold every build.
3. Under **Deployment branches and tags**, choose **Selected branches and tags**. Add a tag rule that matches your release tags, and no branch rule.
4. Add three environment variables. They are not secrets.

| Variable | Value |
| --- | --- |
| `AZURE_SIGNING_CLIENT_ID` | The identity's client ID |
| `AZURE_SIGNING_TENANT_ID` | The tenant ID |
| `AZURE_SIGNING_SUBSCRIPTION_ID` | The subscription ID |

## Let the signing job in

Add a flexible federated identity credential to the Azure identity. It compares three claims in the token GitHub gives the job. The environment in `sub` keeps out every other job of the release, including the one in the same workflow that attests your files.

Look up the repository's numeric ID:

```sh
gh api repos/<owner>/<repository> --jq .id
```

Create the credential for an application with this expression. Azure's command line has no command of its own for flexible credentials, so call Microsoft Graph with `az rest`. For a managed identity, see [Microsoft's guide](https://learn.microsoft.com/en-us/entra/workload-id/workload-identities-flexible-federated-identity-credentials#user-assigned-managed-identity).

```sh
cat >credential.json <<'JSON'
{
  "name": "release-signing",
  "issuer": "https://token.actions.githubusercontent.com",
  "audiences": ["api://AzureADTokenExchange"],
  "claimsMatchingExpression": {
    "value": "claims['sub'] eq 'repo:<owner>/<repository>:environment:windows-signing' and claims['repository_id'] eq '<repository-id>' and claims['job_workflow_ref'] matches '<owner>/<repository>/.github/workflows/build.yml@refs/tags/*'",
    "languageVersion": 1
  }
}
JSON
az rest --method post \
  --url "https://graph.microsoft.com/beta/applications/<application-object-id>/federatedIdentityCredentials" \
  --headers "Content-Type=application/json" \
  --body @credential.json
```

A repository created, renamed or transferred after 15 July 2026 has numeric IDs in its subject: `repo:<owner>@<owner-id>/<repository>@<repository-id>:environment:windows-signing`. Use that form in `sub` when yours does.

## Turn signing on

[Run the interview](adopt.md#run-the-interview), or [update the template with `--reanswer`](adopt.md#update-the-template), and answer:

| Question | Answer |
| --- | --- |
| How are the Windows programs in the GitHub Release signed? (`windows_signing`) | `azure-trusted-signing` |
| Name a build whose programs are signed (`windows_signing_builds`) | The default lists every build with a Windows build runner or smoke runner. Leave out a build to publish it unsigned. |
| Which GitHub environment does the signing job enter? (`windows_signing_environment`) | `windows-signing` |
| What is the signing account's endpoint? (`windows_signing_endpoint`) | The **Account URI**, such as `https://eus.codesigning.azure.net/` |
| What is the signing account's name? (`windows_signing_account`) | The account's name |
| Which certificate profile signs? (`windows_signing_certificate_profile`) | The Public Trust profile's name |
| Which publisher name must the signatures carry? (`windows_signing_publisher_cn`) | Optional. The common name on the certificate, such as `Example Company LLC`. The release then refuses a program signed under any other name. |

If your organization allows only selected actions, allow `azure/login@*` and `azure/artifact-signing-action@*`.

## Prepare the build action

The chain signs `.exe`, `.dll`, `.msi`, `.msix` and `.cab` files, on their own or inside a `.zip`, `.tar.gz` or `.tgz`. It keeps each archive's file order, times and permissions. It does not open an archive inside another archive.

A signed build fails when:

- it has no program to sign;
- it has a file in a format the chain cannot open or sign, such as `.7z`, `.tar.xz` or `.msixbundle`;
- an archive holds a link, an encrypted file, or a path outside the archive;
- another file of the build holds the SHA-256 or SHA-512 checksum, in hexadecimal, of a file from before it was signed.

Have your build action write no checksums, and leave them to the release's `SHA256SUMS`, which covers the signed files. The chain looks for old checksums only in files of up to 1 MiB, and does not recognize another algorithm or encoding such as Base64. A checksum it misses is published wrong.

## Check the result

After the next release, open its **Release** run. **Sign the Windows programs** lists each program it signed, and **Check the Windows signatures** lists each one again after it was staged. On Windows, check a downloaded program yourself:

```powershell
Get-AuthenticodeSignature .\app.exe | Format-List Status, SignerCertificate, TimeStamperCertificate
```

`Status` is `Valid`. The timestamp keeps the signature valid after the certificate expires.

[Rehearsals](release-chain.md#rehearsal) sign nothing, because they run a pull request's code. They say so in a notice.

## When signing fails

A failed signature stops the release before anything is public. What to do next depends on where the fix is, because a rerun uses the tagged commit:

- **Retry:** the fix is in Azure or in the GitHub environment. [Re-run the failed jobs](recover-standalone.md#retry-the-failed-jobs).
- **New version:** the fix is in the repository, such as an interview answer or your build action. A rerun would fail again. [Ship the fix in a newer version](recover-standalone.md#ship-a-fix-in-a-newer-version).

| The run says | Fix | Then |
| --- | --- | --- |
| **Sign in to Azure** fails and names no matching federated identity | Compare the credential's three claims with the subject and workflow in the error, and correct the credential. | Retry |
| `Ensure 'client-id' and 'tenant-id' are supplied`, or the same for `subscription-id` | Set the environment's three variables. | Retry |
| **Sign the programs** fails with HTTP 403 | Give the identity the signer role on this certificate profile. | Retry |
| **Sign the programs** fails with HTTP 403, and the identity has that role | Correct `windows_signing_endpoint` to the account's own region. | New version |
| `its signature is UnknownError` | Windows does not trust the certificate. Create a **Public Trust** certificate profile, and name it in `windows_signing_certificate_profile`. | New version |
| `its publisher is '…', not '…'` | Correct `windows_signing_publisher_cn`, or name the profile you meant. | New version |
| `gives a checksum of … from before it was signed` | Stop your build action from writing that checksum. | New version |
| `wrote no program to sign`, or a format or archive the chain refuses | Change what your build action writes, or leave the build out of `windows_signing_builds`. | New version |
