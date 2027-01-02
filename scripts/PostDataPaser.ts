import fs from "fs";
import path from "path";
import matter from "gray-matter";
import { marked } from "marked";
import { BlogPost } from "../src/lib/PostData";
import { PhotoPost } from "../src/lib/PostData";
// Amazonのアフィリエイトリンクに rel="sponsored" を付ける（Googleの広告リンク推奨）
const defaultRenderer = new marked.Renderer();
const amazonHost = /(^|\.)(amazon\.co\.jp|amazon\.com|amzn\.to|amzn\.asia|link\.amazon)$/i;
const isAmazonLink = (href: string) => {
  try {
    return amazonHost.test(new URL(href, "https://rhoknov.net").hostname);
  } catch {
    return false;
  }
};
let foundAmazonLink = false; // 記事ごとに変換前にリセットし、アソシエイト表記の表示に使う
marked.use({
  renderer: {
    link(href, title, text) {
      const html = defaultRenderer.link.call(this, href, title, text);
      if (!href || !isAmazonLink(href)) return html;
      foundAmazonLink = true;
      return html.replace("<a ", '<a rel="sponsored nofollow" ');
    },
  },
});

const blogDirPath = "content/posts/";
const blogOutputFilePath = "src/lib/generated/blog_output.json";
const photoDirPath = "content/photos/";
const photoOutputFilePath = "src/lib/generated/photo_output.json";
const photoThumbnailManifestPath = "static/photo-thumbnails/manifest.json";

const parsePhotoMarkdownFilesToJSON = () => {
  const allPosts: PhotoPost[] = [];
  const thumbnails: { id: string; width: number; height: number }[] =
    JSON.parse(fs.readFileSync(photoThumbnailManifestPath, "utf-8")).photos;

  const fullDirPath = path.resolve(photoDirPath);
  const files = fs.readdirSync(fullDirPath);

  files.forEach((file) => {
    if (path.extname(file) === ".md") {
      const filePath = path.join(fullDirPath, file);
      const fileContent = fs.readFileSync(filePath, "utf-8");
      const { data, content } = matter(fileContent);

      const explanation = marked(content);
      const id = path.basename(file, ".md");
      const thumbnail = thumbnails.find((photo) => photo.id === id);
      allPosts.push(
        {
          ...data,
          explanation,
          id,
          width: thumbnail?.width,
          height: thumbnail?.height,
        } as PhotoPost,
      );
    }
  });
  fs.writeFileSync(
    photoOutputFilePath,
    JSON.stringify(allPosts, null, 2),
    "utf-8",
  );
  console.log(`JSON file created at: ${photoOutputFilePath}`);
};
const parseBlogMarkdownFilesToJSON = () => {
  const allPosts: BlogPost[] = [];

  const fullDirPath = path.resolve(blogDirPath);
  const files = fs.readdirSync(fullDirPath);

  files.forEach((file) => {
    if (path.extname(file) === ".md") {
      const filePath = path.join(fullDirPath, file);
      const fileContent = fs.readFileSync(filePath, "utf-8");
      const { data, content } = matter(fileContent);

      foundAmazonLink = false;
      const content_html = marked(content);
      allPosts.push(
        {
          ...data,
          content: content_html,
          has_amazon_link: foundAmazonLink,
          id: path.basename(file, ".md"),
        } as BlogPost,
      );
    }
  });
  fs.writeFileSync(
    blogOutputFilePath,
    JSON.stringify(allPosts, null, 2),
    "utf-8",
  );
  console.log(`JSON file created at: ${blogOutputFilePath}`);
};

parseBlogMarkdownFilesToJSON();
parsePhotoMarkdownFilesToJSON();
