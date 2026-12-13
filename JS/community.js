
/* ==========================================================
   GREENCONNECT 3.0
   COMMUNITY MANAGEMENT SYSTEM
========================================================== */

"use strict";

const GreenCommunity = (() => {

    let posts = [
        {
            id: 1,
            author: "Aarav Sharma",
            role: "Community Member",
            category: "Solar Energy",
            content: "Our community installed solar panels on the rooftop. We are now generating clean electricity!",
            likes: 24,
            date: new Date().toISOString()
        },
        {
            id: 2,
            author: "Priya Kumar",
            role: "Energy Volunteer",
            category: "Awareness",
            content: "Let's organize a renewable energy awareness campaign and encourage everyone to save electricity.",
            likes: 18,
            date: new Date().toISOString()
        }
    ];

    const getElement = id => document.getElementById(id);

    function escapeHTML(value) {
        return String(value).replace(/[&<>"']/g, character => ({
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#039;"
        })[character]);
    }

    function formatDate(date) {
        return new Date(date).toLocaleDateString("en-IN", {
            day: "numeric",
            month: "short",
            year: "numeric"
        });
    }

    function renderPosts() {
        const container = getElement("communityPosts");

        if (!container) return;

        if (posts.length === 0) {
            container.innerHTML = `
                <div class="empty-state">
                    <h3>No community posts yet</h3>
                    <p>Be the first to share something positive!</p>
                </div>
            `;
            return;
        }

        container.innerHTML = posts.map(post => `
            <article class="community-post" data-post-id="${post.id}">

                <div class="post-header">
                    <div class="avatar">
                        ${escapeHTML(post.author.charAt(0).toUpperCase())}
                    </div>

                    <div class="post-author">
                        <h3>${escapeHTML(post.author)}</h3>
                        <small>
                            ${escapeHTML(post.role)} ·
                            ${formatDate(post.date)}
                        </small>
                    </div>
                </div>

                <span class="badge">
                    ${escapeHTML(post.category)}
                </span>

                <p class="post-content">
                    ${escapeHTML(post.content)}
                </p>

                <div class="post-actions">
                    <button
                        type="button"
                        class="post-like-btn"
                        data-like-id="${post.id}"
                        aria-label="Like this post">
                        ♥ ${post.likes} Likes
                    </button>
                </div>

            </article>
        `).join("");
    }

    function addPost(author, category, content) {
        const cleanAuthor = String(author || "").trim();
        const cleanCategory = String(category || "").trim();
        const cleanContent = String(content || "").trim();

        if (!cleanAuthor || !cleanCategory || !cleanContent) {
            alert("Please complete all post details.");
            return false;
        }

        if (cleanContent.length > 1000) {
            alert("Your post must be under 1000 characters.");
            return false;
        }

        const newPost = {
            id: Date.now(),
            author: cleanAuthor,
            role: "Community Member",
            category: cleanCategory,
            content: cleanContent,
            likes: 0,
            date: new Date().toISOString()
        };

        posts.unshift(newPost);
        renderPosts();

        return true;
    }

    function likePost(postId) {
        const post = posts.find(item =>
            item.id === Number(postId)
        );

        if (!post) return;

        post.likes++;
        renderPosts();
    }

    function handlePostSubmit(event) {
        event.preventDefault();

        const author = getElement("postAuthor")?.value;
        const category = getElement("postCategory")?.value;
        const content = getElement("postContent")?.value;

        const success = addPost(author, category, content);

        if (success) {
            event.target.reset();
            alert("Your community post has been published!");
        }
    }

    function handlePostClick(event) {
        const button = event.target.closest("[data-like-id]");

        if (!button) return;

        likePost(button.dataset.likeId);
    }

    function initialize() {
        const form = getElement("communityPostForm");
        const container = getElement("communityPosts");

        if (form) {
            form.addEventListener("submit", handlePostSubmit);
        }

        if (container) {
            container.addEventListener("click", handlePostClick);
        }

        renderPosts();

        console.log("GREENCONNECT Community initialized.");
    }

    return {
        initialize,
        addPost,
        likePost,
        renderPosts
    };

})();

document.addEventListener("DOMContentLoaded", () => {
    GreenCommunity.initialize();
});

window.GREENCONNECT_COMMUNITY = GreenCommunity;
