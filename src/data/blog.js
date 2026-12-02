import posts from "virtual:blog-posts";
export const blogPosts = posts;
export const findBlogPost = (slug) => blogPosts.find((post) => post.slug === slug);
