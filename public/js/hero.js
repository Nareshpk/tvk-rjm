/* ======================================================
   HERO SECTION JAVASCRIPT
====================================================== */

document.addEventListener("componentsLoaded", function () {
    
    // Typing Animation Engine Inside Hero
    const typingSpan = document.getElementById("typing-text");
    const phrases = ["மக்கள் வளர்ச்சியே எங்கள் நோக்கம்", "வெளிப்படையான தூய்மையான நிர்வாகம்", "மாற்றத்தை நோக்கிய மக்கள் உழைப்பு"];
    let phraseIdx = 0, charIdx = 0, isDeleting = false;

    function runTypingLoop() {
        let currentPhrase = phrases[phraseIdx];
        if (isDeleting) {
            typingSpan.textContent = currentPhrase.substring(0, charIdx - 1);
            charIdx--;
        } else {
            typingSpan.textContent = currentPhrase.substring(0, charIdx + 1);
            charIdx++;
        }

        let speed = isDeleting ? 40 : 90;
        if (!isDeleting && charIdx === currentPhrase.length) {
            speed = 2000; // Standstill hold duration
            isDeleting = true;
        } else if (isDeleting && charIdx === 0) {
            isDeleting = false;
            phraseIdx = (phraseIdx + 1) % phrases.length;
            speed = 400; // Hold gap before next phrase loop triggers
        }
        setTimeout(runTypingLoop, speed);
    }
    if (typingSpan) runTypingLoop();

    // Animated Counters Setup
    const counters = document.querySelectorAll(".counter");
    const observerOptions = { threshold: 0.5, rootMargin: "0px" };
    
    const counterObserver = new IntersectionObserver(function (entries, observer) {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const target = entry.target;
                const limit = parseInt(target.getAttribute("data-target"), 10);
                let count = 0;
                const increment = Math.ceil(limit / 40);
                
                const updateCounter = () => {
                    count += increment;
                    if (count >= limit) {
                        target.textContent = limit + "+";
                    } else {
                        target.textContent = count + "+";
                        setTimeout(updateCounter, 25);
                    }
                };
                updateCounter();
                observer.unobserve(target);
            }
        });
    }, observerOptions);
    counters.forEach(c => counterObserver.observe(c));
});
