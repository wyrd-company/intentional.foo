---
intentional-foo: patch
---

Document that the Homebrew publish step reads the Actions secret FORMULAE_PUBLISH_KEY, an SSH key with write access to the tap that can be an organization secret shared by every product that publishes to the tap, and no longer asks for a deploy key per repository.
