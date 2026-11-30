import { getPublishedPosts } from '@/utils/posts';

export async function GET() {
  const posts = await getPublishedPosts();
  return Response.json(posts.map(({ id, data }) => ({
    title: data.title,
    description: data.description,
    category: data.category,
    tags: data.tags,
    url: `/blog/${id}`,
  })));
}
