require("dotenv").config();

const express = require("express");
const cors = require("cors");
const { MongoClient } = require("mongodb");

const app = express();

app.use(cors());
app.use(express.json());

const PORT = Number(process.env.PORT || 3000);

const client = new MongoClient(process.env.MONGODB_URI);

let posts;
let counters;


// Generate incremental IDs
async function getNextId(type) {
    const counter = await counters.findOneAndUpdate(
        { _id: type },
        { $inc: { value: 1 } },
        {
            upsert: true,
            returnDocument: "after",
            includeResultMetadata: false
        }
    );

    return counter.value;
}


// Format comments for frontend compatibility
function formatComment(comment) {
    const text = comment.text ?? comment.comment;

    return {
        id: comment.id,
        text: text,
        comment: text
    };
}


// Format posts for frontend compatibility
function formatPost(post) {
    const title = post.title ?? post.name;

    return {
        id: post.id,
        title: title,
        name: title,
        content: post.content,
        comments: (post.comments || []).map(formatComment)
    };
}


// Home route
app.get("/", (req, res) => {
    res.send("Mini Twitter is running with MongoDB.");
});


// 1. Get all posts
app.get("/posts", async (req, res) => {

    const allPosts = await posts
        .find({})
        .sort({ id: 1 })
        .toArray();

    res.json(allPosts.map(formatPost));
});


// 2. Get a specific post
app.get("/posts/:id", async (req, res) => {

    const id = Number(req.params.id);

    const post = await posts.findOne({ id });

    if (!post) {
        return res.status(404).json({
            error: "Post not found"
        });
    }

    res.json(formatPost(post));
});


// 3. Create a new post
app.post("/posts", async (req, res) => {

    const title = req.body.title ?? req.body.name;
    const content = req.body.content;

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

    const post = {
        id: await getNextId("post"),
        title: title.trim(),
        content: content.trim(),
        comments: []
    };

    await posts.insertOne(post);

    res.status(201).json(formatPost(post));
});


// 4. Update a post
app.put("/posts/:id", async (req, res) => {

    const id = Number(req.params.id);

    const title = req.body.title ?? req.body.name;
    const content = req.body.content;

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

    const updatedPost = await posts.findOneAndUpdate(
        { id },
        {
            $set: {
                title: title.trim(),
                content: content.trim()
            }
        },
        {
            returnDocument: "after",
            includeResultMetadata: false
        }
    );

    if (!updatedPost) {
        return res.status(404).json({
            error: "Post not found"
        });
    }

    res.json(formatPost(updatedPost));
});


// 5. Delete a post
app.delete("/posts/:id", async (req, res) => {

    const id = Number(req.params.id);

    const result = await posts.deleteOne({ id });

    if (result.deletedCount === 0) {
        return res.status(404).json({
            error: "Post not found"
        });
    }

    res.status(204).end();
});


// 6. Create a new comment
app.post("/posts/:id/comments", async (req, res) => {

    const id = Number(req.params.id);

    const text = req.body.text ?? req.body.comment;

    if (typeof text !== "string" || !text.trim()) {
        return res.status(400).json({
            error: "Comment text is required"
        });
    }

    const post = await posts.findOne({ id });

    if (!post) {
        return res.status(404).json({
            error: "Post not found"
        });
    }

    const comment = {
        id: await getNextId("comment"),
        text: text.trim()
    };

    const result = await posts.updateOne(
        { id },
        {
            $push: {
                comments: comment
            }
        }
    );

    if (result.matchedCount === 0) {
        return res.status(404).json({
            error: "Post not found"
        });
    }

    res.status(201).json(formatComment(comment));
});


// 7. Get all comments of a post
app.get("/posts/:id/comments", async (req, res) => {

    const id = Number(req.params.id);

    const post = await posts.findOne({ id });

    if (!post) {
        return res.status(404).json({
            error: "Post not found"
        });
    }

    res.json((post.comments || []).map(formatComment));
});


// Error handling
app.use((err, req, res, next) => {

    console.error(err.message);

    res.status(500).json({
        error: "Internal server error"
    });
});


// Connect to MongoDB and start server
async function startServer() {

    try {
        await client.connect();

        const db = client.db(process.env.MONGODB_DB);

        await db.command({ ping: 1 });

        posts = db.collection("posts");
        counters = db.collection("counters");

        console.log("MongoDB connected successfully");
        console.log("Database:", db.databaseName);

        app.listen(PORT, () => {
            console.log(
                `Server running on http://localhost:${PORT}`
            );
        });

    } catch (error) {
        console.error("Connection failed:", error.message);
        await client.close();
        process.exit(1);
    }
}

startServer();