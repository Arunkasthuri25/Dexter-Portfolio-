const menuBtn = document.getElementById("menuBtn");
const navMenu = document.getElementById("navMenu");
const year = document.getElementById("year");
const viewerPostForm = document.getElementById("viewerPostForm");
const viewerStatus = document.getElementById("viewerStatus");
const viewerFile = document.getElementById("viewerFile");
const publishedBlogsContainer = document.getElementById("publishedBlogs");
const publishedBlogsStatus = document.getElementById("publishedBlogsStatus");

const MAX_FILE_SIZE_BYTES = 1024 * 1024 * 10;
const MAX_EXCERPT_LENGTH = 220;
const LOCAL_STORAGE_KEY = "portfolioViewerBlogs";

if (year) {
  year.textContent = new Date().getFullYear();
}

const toSafeText = (value) => {
  if (typeof value !== "string") {
    return "";
  }

  return value.replace(/\s+/g, " ").trim();
};

const toExcerpt = (text) => {
  const normalized = toSafeText(text);
  if (normalized.length <= MAX_EXCERPT_LENGTH) {
    return normalized;
  }

  return `${normalized.slice(0, MAX_EXCERPT_LENGTH - 3)}...`;
};

const readLocalBlogs = () => {
  try {
    const raw = window.localStorage.getItem(LOCAL_STORAGE_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch (error) {
    return [];
  }
};

const saveLocalBlogs = (posts) => {
  try {
    window.localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(posts));
  } catch (error) {
    if (viewerStatus) {
      viewerStatus.textContent =
        "Your blog is visible now, but local save failed in this browser.";
    }
  }
};

const createBlogCard = (post) => {
  const article = document.createElement("article");
  article.className = "card";

  const title = document.createElement("h3");
  title.textContent = toSafeText(post.title) || "Untitled Blog";
  article.appendChild(title);

  const meta = document.createElement("p");
  meta.className = "small-note";
  const author = toSafeText(post.author) || "Anonymous";
  const date = toSafeText(post.date) || "";
  meta.textContent = date ? `By ${author} | ${date}` : `By ${author}`;
  article.appendChild(meta);

  const excerpt = document.createElement("p");
  excerpt.textContent = toExcerpt(post.content || "");
  article.appendChild(excerpt);

  if (post.fileName) {
    const attachment = document.createElement("p");
    attachment.className = "small-note";
    attachment.textContent = `Attachment submitted: ${toSafeText(post.fileName)}`;
    article.appendChild(attachment);
  }

  return article;
};

const renderPublishedBlogs = () => {
  if (!publishedBlogsContainer || !publishedBlogsStatus) {
    return;
  }

  const posts = readLocalBlogs();
  publishedBlogsContainer.innerHTML = "";

  if (!posts.length) {
    publishedBlogsStatus.textContent = "No blogs posted yet.";
    return;
  }

  posts.forEach((post) => {
    publishedBlogsContainer.appendChild(createBlogCard(post));
  });

  publishedBlogsStatus.textContent = `${posts.length} blog(s) published.`;
};

if (viewerPostForm) {
  viewerPostForm.addEventListener("submit", (event) => {
    event.preventDefault();

    const formData = new FormData(viewerPostForm);
    const author = String(formData.get("viewerName") || "").trim();
    const title = String(formData.get("viewerTitle") || "").trim();
    const content = String(formData.get("viewerContent") || "").trim();
    const file = viewerFile && viewerFile.files ? viewerFile.files[0] : null;

    if (!author || !title || !content) {
      if (viewerStatus) {
        viewerStatus.textContent = "Please fill all fields before submitting.";
      }
      return;
    }

    if (file) {
      if (file.size > MAX_FILE_SIZE_BYTES) {
        if (viewerStatus) {
          viewerStatus.textContent = "File is too large. Please upload up to 10 MB.";
        }
        return;
      }
    }

    const posts = readLocalBlogs();
    const publishedPost = {
      author,
      title,
      content,
      fileName: file ? file.name : "",
      date: new Date().toLocaleDateString()
    };
    posts.unshift(publishedPost);
    saveLocalBlogs(posts);
    renderPublishedBlogs();
    viewerPostForm.reset();

    if (viewerStatus) {
      viewerStatus.textContent = "Blog published successfully.";
    }
  });
}

if (menuBtn && navMenu) {
  const closeMenu = () => {
    navMenu.classList.remove("show");
    menuBtn.setAttribute("aria-expanded", "false");
  };

  const toggleMenu = () => {
    const isOpen = navMenu.classList.toggle("show");
    menuBtn.setAttribute("aria-expanded", String(isOpen));
  };

  menuBtn.addEventListener("click", () => {
    toggleMenu();
  });

  navMenu.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", () => closeMenu());
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
      closeMenu();
    }
  });

  document.addEventListener("click", (event) => {
    const clickedInsideMenu = navMenu.contains(event.target);
    const clickedMenuButton = menuBtn.contains(event.target);

    if (!clickedInsideMenu && !clickedMenuButton) {
      closeMenu();
    }
  });
}

renderPublishedBlogs();
