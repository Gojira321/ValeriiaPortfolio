const FADE_DURATION = 600;
const SLIDE_DURATION = 600;

function wait(milliseconds) {
    return new Promise(resolve => setTimeout(resolve, milliseconds));
}

function setupNavigation() {
    document.querySelectorAll("a[href]").forEach(link => {
        link.addEventListener("click", async event => {
            const targetUrl = link.href;
            const targetName = link.textContent.trim();
            const slideDirection =
                targetName === "Art" ? "right" :
                targetName === "Book Illustrations" ? "left" :
                null;

            if (link.origin !== window.location.origin) {
                return;
            }

            event.preventDefault();

            if (slideDirection) {
                document.body.classList.add(`page-sliding-out-${slideDirection}`);
            } else {
                document.body.classList.add("page-fading-out");
            }

            await wait(slideDirection ? SLIDE_DURATION : FADE_DURATION);

            try {
                const response = await fetch(targetUrl);

                if (!response.ok) {
                    throw new Error(`Could not load ${targetUrl}`);
                }

                const html = await response.text();
                const parsedPage = new DOMParser().parseFromString(html, "text/html");

                document.body.className = parsedPage.body.className;
                document.body.innerHTML = parsedPage.body.innerHTML;
                document.title = parsedPage.title;
                window.history.pushState({}, "", targetUrl);

                document.body.classList.remove(
                    "page-fading-out",
                    "page-sliding-out-left",
                    "page-sliding-out-right"
                );

                if (slideDirection) {
                    document.body.classList.add(
                        slideDirection === "left"
                            ? "page-sliding-in-from-right"
                            : "page-sliding-in-from-left"
                    );
                }

                document.body.classList.remove("page-loaded");
                void document.body.offsetWidth;
                document.body.classList.add("page-loaded");
                setupNavigation();

                if (slideDirection) {
                    await wait(SLIDE_DURATION);
                    document.body.classList.remove(
                        "page-sliding-in-from-left",
                        "page-sliding-in-from-right"
                    );
                }
            } catch {
                document.body.classList.remove(
                    "page-fading-out",
                    "page-sliding-out-left",
                    "page-sliding-out-right"
                );
            }
        });
    });
}

window.addEventListener("load", () => {
    document.body.classList.add("page-loaded");
});

setupNavigation();