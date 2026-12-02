const express = require("express");

const app = express();
app.use(express.json()); 

const posts = [];
const comments = [];
let nextPostId = 1;
let nextCommentId = 1;

const findPost = (req) => posts.find((p) => p.id === Number(req.params.id));

app.post("/posts", (req, res) => {
  const { title, content } = req.body;
  if (!title || !content) {
    return res.status(400).json({ error: "title and content are required" });
  }
  const post = { id: nextPostId++, title, content };
  posts.push(post);
  res.status(201).json(post);
});

app.get("/posts", (req, res) => {
  res.json(posts);
});

app.put("/posts/:id", (req, res) => {
  const post = findPost(req);
  if (!post) return res.status(404).json({ error: "Post not found" });

  const { title, content } = req.body;
  if (title !== undefined) post.title = title;
  if (content !== undefined) post.content = content;
  res.json(post);
});

app.delete("/posts/:id", (req, res) => {
  const index = posts.findIndex((p) => p.id === Number(req.params.id));
  if (index === -1) return res.status(404).json({ error: "Post not found" });

  const [deleted] = posts.splice(index, 1);
  for (let i = comments.length - 1; i >= 0; i--) {
    if (comments[i].postId === deleted.id) comments.splice(i, 1);
  }
  res.status(204).end();
});

app.post("/posts/:id/comments", (req, res) => {
  const post = findPost(req);
  if (!post) return res.status(404).json({ error: "Post not found" });

  const { content } = req.body;
  if (!content) return res.status(400).json({ error: "content is required" });

  const comment = { id: nextCommentId++, postId: post.id, content };
  comments.push(comment);
  res.status(201).json(comment);
});

app.get("/posts/:id/comments", (req, res) => {
  const post = findPost(req);
  if (!post) return res.status(404).json({ error: "Post not found" });

  res.json(comments.filter((c) => c.postId === post.id));
});

app.listen(4000, () => {
  console.log("Server running on http://localhost:4000");
});