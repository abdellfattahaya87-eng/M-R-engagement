
document.addEventListener("DOMContentLoaded", function () {

  function wait(ms) {
    return new Promise(function (resolve) {
      setTimeout(resolve, ms);
    });
  }


  // =====================================
  // OPENING GATE - ALL SIX IMAGES
  // =====================================

  const frames = [
    "01-bow-tied.png",
    "02-bow-loosening.png",
    "03-bow-untied.png",
    "04-doors-start-opening.png",
    "05-doors-opening.png",
    "06-doors-fully-open.png"
  ];

  const opening = document.getElementById("openingScreen");

  const openingImage = document.getElementById("openingImage");
  const nextOpeningImage = document.getElementById("nextOpeningImage");

  const openButton = document.getElementById("openInvitation");

  const openingHint = document.getElementById("openingHint");
  const openingBottom = document.getElementById("openingBottom");

  const invitation = document.getElementById("invitation");

  const music = document.getElementById("engagementMusic");
  const musicButton = document.getElementById("musicButton");

  let started = false;

  let currentLayer = openingImage;
  let nextLayer = nextOpeningImage;


  // =====================================
  // PRELOAD IMAGES
  // =====================================

  function preloadImage(path) {

    return new Promise(function (resolve) {

      const image = new Image();

      image.onload = function () {
        resolve(true);
      };

      image.onerror = function () {
        console.error("Image not found:", path);
        resolve(false);
      };

      image.src = path;

    });

  }


  // =====================================
  // CHANGE BETWEEN TWO LAYERS
  // =====================================

  async function changeGateFrame(path) {

    const loaded = await preloadImage(path);

    if (!loaded) return;

    nextLayer.src = path;

    await wait(30);

    nextLayer.classList.add("visible");

    await wait(250);

    currentLayer.classList.remove("visible");

    const oldLayer = currentLayer;

    currentLayer = nextLayer;
    nextLayer = oldLayer;

    await wait(250);

  }


  // =====================================
  // CONTINUOUS DRAWING FRAME
  // =====================================

  const photoFrame = document.querySelector(".photo-frame");

  let photoAnimationStarted = false;


  function createDrawingFrame() {

    if (!photoFrame) return;

    const oldLayer = photoFrame.querySelector(
      ".frame-drawing-layer"
    );

    if (oldLayer) {
      oldLayer.remove();
    }

    const svgNS = "http://www.w3.org/2000/svg";

    const svg = document.createElementNS(svgNS, "svg");

    svg.setAttribute("viewBox", "0 0 100 128");
    svg.setAttribute("preserveAspectRatio", "none");

    svg.classList.add("frame-drawing-layer");


    // ARCH-SHAPED FRAME PATH

    const pathData =
      "M 3 125 L 3 50 A 47 47 0 0 1 97 50 L 97 125 L 3 125";


    // MAIN GOLD LINE

    const mainLine = document.createElementNS(
      svgNS,
      "path"
    );

    mainLine.setAttribute("d", pathData);

    mainLine.classList.add("frame-drawing-line");


    // SOFT CHAMPAGNE HIGHLIGHT

    const highlightLine = document.createElementNS(
      svgNS,
      "path"
    );

    highlightLine.setAttribute("d", pathData);

    highlightLine.classList.add("frame-drawing-highlight");


    svg.appendChild(mainLine);
    svg.appendChild(highlightLine);

    photoFrame.appendChild(svg);


    // GET THE REAL PATH LENGTH

    const totalLength = mainLine.getTotalLength();

    mainLine.style.setProperty(
      "--line-length",
      totalLength
    );

    highlightLine.style.setProperty(
      "--line-length",
      totalLength
    );

  }


  // =====================================
  // START FRAME DRAWING
  // =====================================

  function startPhotoFrameAnimation() {

    if (photoAnimationStarted || !photoFrame) return;

    photoAnimationStarted = true;

    createDrawingFrame();

    photoFrame.classList.add("frame-assembling");

  }


  // =====================================
  // START WHEN PHOTO ENTERS SCREEN
  // =====================================

  if (photoFrame && "IntersectionObserver" in window) {

    const photoObserver = new IntersectionObserver(
      function (entries) {

        entries.forEach(function (entry) {

          if (entry.isIntersecting) {

            startPhotoFrameAnimation();

            photoObserver.disconnect();

          }

        });

      },
      {
        threshold: 0.35
      }
    );

    photoObserver.observe(photoFrame);

  } else if (photoFrame) {

    startPhotoFrameAnimation();

  }


  // =====================================
  // START OPENING
  // =====================================

  async function startOpening() {

    if (started) return;

    started = true;

    openButton.disabled = true;

    openingHint.style.opacity = "0";
    openingBottom.style.opacity = "0";


    // START MUSIC

    music.volume = 0.5;

    music.play().then(function () {

      musicButton.textContent = "Pause Music";

    }).catch(function (error) {

      console.log("Music could not start:", error);

      musicButton.textContent = "Play Music";

    });


    // LOAD ALL SIX IMAGES

    await Promise.all(
      frames.map(function (path) {
        return preloadImage(path);
      })
    );

    await wait(100);


    // SHOW IMAGES 02 TO 06

    for (let i = 1; i < frames.length; i++) {

      await changeGateFrame(frames[i]);

    }


    // KEEP FINAL IMAGE VISIBLE

    await wait(400);


    // SHOW INVITATION

    invitation.classList.add("visible");

    await wait(500);

    opening.classList.add("finished");

    musicButton.classList.add("visible");

    await wait(850);

    opening.style.display = "none";

    window.scrollTo(0, 0);

  }


  // CLICK GATE

  openButton.addEventListener("click", startOpening);


  // =====================================
  // MUSIC CONTROL
  // =====================================

  musicButton.addEventListener("click", function () {

    if (music.paused) {

      music.play().then(function () {

        musicButton.textContent = "Pause Music";

      }).catch(function (error) {

        console.log("Music could not start:", error);

      });

    } else {

      music.pause();

      musicButton.textContent = "Play Music";

    }

  });


  // =====================================
  // COUNTDOWN
  // ENGAGEMENT: 13 DECEMBER 2026
  // TIME: 7:00 PM
  // =====================================

  const engagementDate = new Date(2026, 11, 13, 19, 0, 0);

  function updateCountdown() {

    const now = new Date();

    const difference = engagementDate - now;

    if (difference <= 0) {

      document.getElementById("countdown").innerHTML =
        "<p class='countdown-finished'>Today is our special day!</p>";

      return;

    }


    const days = Math.floor(
      difference / (1000 * 60 * 60 * 24)
    );

    const hours = Math.floor(
      (difference / (1000 * 60 * 60)) % 24
    );

    const minutes = Math.floor(
      (difference / (1000 * 60)) % 60
    );

    const seconds = Math.floor(
      (difference / 1000) % 60
    );


    document.getElementById("days").textContent = days;

    document.getElementById("hours").textContent =
      String(hours).padStart(2, "0");

    document.getElementById("minutes").textContent =
      String(minutes).padStart(2, "0");

    document.getElementById("seconds").textContent =
      String(seconds).padStart(2, "0");

  }


  // UPDATE COUNTDOWN EVERY SECOND

  updateCountdown();

  setInterval(updateCountdown, 1000);


});
