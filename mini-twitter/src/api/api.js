const API_URL = "http://localhost:3000";

// 1. Get all posts
export const getAllPosts = async () => {
  try {
    const response = await fetch(`${API_URL}/posts`);

    if (!response.ok) {
      throw new Error("Failed to fetch posts");
    }

    const data = await response.json();

    return data;

  } catch (error) {
    console.error("Error getting posts:", error);
    throw error;
  }
};


// 2. Get one post and its comments
export const getPostDetails = async (postId) => {
  try {
    const [postResponse, commentsResponse] = await Promise.all([
      fetch(`${API_URL}/posts/${postId}`),
      fetch(`${API_URL}/posts/${postId}/comments`)
    ]);

    if (!postResponse.ok) {
      throw new Error("Failed to fetch post");
    }

    if (!commentsResponse.ok) {
      throw new Error("Failed to fetch comments");
    }

    const postData = await postResponse.json();
    const commentsData = await commentsResponse.json();

    return {
      post: postData,
      comments: commentsData
    };

  } catch (error) {
    console.error("Error getting post details:", error);
    throw error;
  }
};


// 3. Create a new post
export const createNewPost = async (newPostData) => {
  try {
    const response = await fetch(`${API_URL}/posts`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify(newPostData)
    });

    if (!response.ok) {
      throw new Error("Failed to create post");
    }

    return await response.json();

  } catch (error) {
    console.error("Error creating post:", error);
    throw error;
  }
};


// 4. Create a new comment
export const createNewComment = async (postId, newCommentData) => {
  try {
    const response = await fetch(
      `${API_URL}/posts/${postId}/comments`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify(newCommentData)
      }
    );

    if (!response.ok) {
      throw new Error("Failed to create comment");
    }

    return await response.json();

  } catch (error) {
    console.error("Error creating comment:", error);
    throw error;
  }
};