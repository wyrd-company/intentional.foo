// The Markdown copy of the Intentional Release product page.
import type { APIRoute } from 'astro';
import { productMarkdown } from '../../lib/product-markdown';
import { componentById, MARKDOWN_TYPE } from '../../lib/site';

export const GET: APIRoute = async () =>
  new Response(await productMarkdown(componentById('intentional-release')!), { headers: { 'Content-Type': MARKDOWN_TYPE } });
