const express = require("express");
const cors = require("cors");

const app = express();

app.use(cors());
app.use(express.json());

const posts = [];

let nextPostId = 1;
let nextCommentId = 1;


app.get("/",(req,res) => {
    res.send("Mini twitter is running.");
});


app.get("/posts", (req, res) => {
    res.json(posts);
});

app.get("/posts/:id", (req, res) => {

    const id = Number(req.params.id);

    const post = posts.find(p => p.id === id);

    if (!post) {
        return res.status(404).json({
            error: "Post not found"
        });
    }

    res.json(post);
});

app.post("/posts", (req, res) => {

    console.log("Received post:", req.body);

    const title = req.body.title ?? req.body.name;
    const content = req.body.content;

    if (
        typeof title !== "string" ||
        typeof content !== "string" ||
        !title.trim() ||
        !content.trim()
    ) {
        return res.status(400).json({
            error: "Title and content are required",
            received: req.body
        });
    }

    const post = {
        id: nextPostId++,
        title: title.trim(),
        name: title.trim(),
        content: content.trim(),
        comments: []
    };

    posts.push(post);

    res.status(201).json(post);
});


app.put("/posts/:id", (req, res) => {

    const id = Number(req.params.id);

    const post = posts.find(p => p.id === id);

    if (!post) {
        return res.status(404).json({
            error: "Post not found"
        });
    }

    const { title, content } = req.body;

    if (
        typeof title !== "string" ||
        typeof content !== "string" ||
        !title.trim() ||
        !content.trim()
    ) {
        return res.status(400).json({
            error: "Title and content are required"
        });
    }

    post.title = title.trim();
    post.content = content.trim();

    res.json(post);
});


app.delete("/posts/:id", (req, res) => {

    const id = Number(req.params.id);

    const index = posts.findIndex(p => p.id === id);

    if (index === -1) {
        return res.status(404).json({
            error: "Post not found"
        });
    }

    posts.splice(index, 1);

    res.status(204).end();
});


app.post("/posts/:id/comments", (req, res) => {

    const id = Number(req.params.id);

    const post = posts.find(p => p.id === id);

    if (!post) {
        return res.status(404).json({
            error: "Post not found"
        });
    }

    const { text } = req.body;

    if (typeof text !== "string" || !text.trim()) {
        return res.status(400).json({
            error: "Comment text is required"
        });
    }

    const comment = {
        id: nextCommentId++,
        text: text.trim()
    };

    post.comments.push(comment);

    res.status(201).json(comment);
});


app.get("/posts/:id/comments", (req, res) => {

    const id = Number(req.params.id);

    const post = posts.find(p => p.id === id);

    if (!post) {
        return res.status(404).json({
            error: "Post not found"
        });
    }

    res.json(post.comments);
});


app.listen(3000, () => {
    console.log("Server running on http://localhost:3000");
});

