const menuBtn = document.getElementById("menuBtn");
const navMenu = document.getElementById("navMenu");
const year = document.getElementById("year");
const viewerPostForm = document.getElementById("viewerPostForm");
const viewerStatus = document.getElementById("viewerStatus");
const viewerFile = document.getElementById("viewerFile");

const MAX_FILE_SIZE_BYTES = 1024 * 1024 * 10;

if (year) {
  year.textContent = new Date().getFullYear();
}

if (viewerPostForm) {
  viewerPostForm.addEventListener("submit", (event) => {
    const formData = new FormData(viewerPostForm);
    const author = String(formData.get("viewerName") || "").trim();
    const title = String(formData.get("viewerTitle") || "").trim();
    const content = String(formData.get("viewerContent") || "").trim();
    const file = viewerFile && viewerFile.files ? viewerFile.files[0] : null;

    if (!author || !title || !content) {
      event.preventDefault();
      if (viewerStatus) {
        viewerStatus.textContent = "Please fill all fields before submitting.";
      }
      return;
    }

    if (file) {
      if (file.size > MAX_FILE_SIZE_BYTES) {
        event.preventDefault();
        if (viewerStatus) {
          viewerStatus.textContent = "File is too large. Please upload up to 10 MB.";
        }
        return;
      }
    }

    if (viewerStatus) {
      viewerStatus.textContent =
        "Submitting... If this is your first time, complete email verification once.";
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
