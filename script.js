// Sakthi Portfolio Javascript Logic
// Interactive ECG Simulator and UI Animations

document.addEventListener('DOMContentLoaded', () => {
    // 1. Mobile Navigation Menu Toggle
    const header = document.getElementById('header');
    const mobileNavToggle = document.getElementById('mobileNavToggle');
    const navMenu = document.getElementById('navMenu');

    if (mobileNavToggle && navMenu) {
        mobileNavToggle.addEventListener('click', () => {
            navMenu.classList.toggle('active');
            mobileNavToggle.classList.toggle('active');
        });

        // Close menu when a link is clicked
        const navLinks = document.querySelectorAll('.nav-link');
        navLinks.forEach(link => {
            link.addEventListener('click', () => {
                navMenu.classList.remove('active');
                mobileNavToggle.classList.remove('active');
            });
        });
    }

    // Scroll header styling
    window.addEventListener('scroll', () => {
        if (window.scrollY > 50) {
            header.classList.add('scrolled');
        } else {
            header.classList.remove('scrolled');
        }
    });

    // 2. Subtitle Typing Animation
    const typingTextElement = document.querySelector('.typing-text');
    if (typingTextElement) {
        const words = [
            "Biomedical Engineering Student",
            "Circuit Analyst & Designer",
            "Tech & AI Innovator",
            "Digital Web Developer"
        ];
        let wordIndex = 0;
        let charIndex = 0;
        let isDeleting = false;
        let typingSpeed = 100;

        function type() {
            const currentWord = words[wordIndex];
            if (isDeleting) {
                typingTextElement.textContent = currentWord.substring(0, charIndex - 1);
                charIndex--;
                typingSpeed = 50; // Faster deletion
            } else {
                typingTextElement.textContent = currentWord.substring(0, charIndex + 1);
                charIndex++;
                typingSpeed = 100;
            }

            if (!isDeleting && charIndex === currentWord.length) {
                isDeleting = true;
                typingSpeed = 1500; // Pause at full word
            } else if (isDeleting && charIndex === 0) {
                isDeleting = false;
                wordIndex = (wordIndex + 1) % words.length;
                typingSpeed = 500; // Pause before typing next
            }

            setTimeout(type, typingSpeed);
        }

        // Start typing loop
        setTimeout(type, 1000);
    }

    // 3. Stats Counter Animation
    const stats = {
        Projects: { element: document.getElementById('statProjects'), target: 8, current: 0 },
        Precision: { element: document.getElementById('statPrecision'), target: 90, current: 0 },
        Adapt: { element: document.getElementById('statAdapt'), target: 100, current: 0 }
    };

    const countOptions = {
        threshold: 0.5,
        triggerOnce: true
    };

    const countObserver = new IntersectionObserver((entries, observer) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                // Animate numbers
                Object.keys(stats).forEach(key => {
                    const item = stats[key];
                    if (!item.element) return;
                    
                    const duration = 2000; // ms
                    const frameRate = 1000 / 60; // 60 FPS
                    const totalFrames = duration / frameRate;
                    let frame = 0;

                    const counter = setInterval(() => {
                        frame++;
                        const progress = frame / totalFrames;
                        // Ease out quad
                        const currentVal = Math.round(item.target * (progress * (2 - progress)));
                        
                        if (key === 'Precision') {
                            item.element.textContent = `${currentVal}%`;
                        } else if (key === 'Adapt') {
                            item.element.textContent = `${currentVal}%`;
                        } else {
                            item.element.textContent = currentVal;
                        }

                        if (frame >= totalFrames) {
                            clearInterval(counter);
                            if (key === 'Precision') item.element.textContent = `${item.target}%`;
                            else if (key === 'Adapt') item.element.textContent = `${item.target}%`;
                            else item.element.textContent = item.target;
                        }
                    }, frameRate);
                });
                observer.unobserve(entry.target);
            }
        });
    }, countOptions);

    const aboutSection = document.getElementById('about');
    if (aboutSection) {
        countObserver.observe(aboutSection);
    }

    // 4. Skills Bar Filling Animation
    const skillsList = document.querySelector('#skills');
    const skillBars = document.querySelectorAll('.skill-bar-fill');

    if (skillsList && skillBars.length > 0) {
        const skillObserver = new IntersectionObserver((entries, observer) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    skillBars.forEach(bar => {
                        const targetWidth = bar.getAttribute('data-percentage');
                        bar.style.width = targetWidth;
                    });
                    observer.unobserve(entry.target);
                }
            });
        }, { threshold: 0.2 });

        skillObserver.observe(skillsList);
    }

    // 5. Interactive Bio-Signal Lab (ECG Simulator)
    const ecgCanvas = document.getElementById('ecgCanvas');
    const bpmSlider = document.getElementById('bpmSlider');
    const noiseSlider = document.getElementById('noiseSlider');
    const bpmVal = document.getElementById('bpmVal');
    const noiseVal = document.getElementById('noiseVal');
    const hudBpm = document.getElementById('hudBpm');
    const hudStatus = document.getElementById('hudStatus');
    const presetButtons = document.querySelectorAll('.btn-lab-toggle');

    if (ecgCanvas) {
        const ctx = ecgCanvas.getContext('2d');
        let width = ecgCanvas.offsetWidth;
        let height = ecgCanvas.offsetHeight;
        
        // Match canvas coordinate size to display size
        ecgCanvas.width = width;
        ecgCanvas.height = height;

        // Resize handler
        window.addEventListener('resize', () => {
            if (ecgCanvas.offsetWidth !== width) {
                width = ecgCanvas.offsetWidth;
                height = ecgCanvas.offsetHeight;
                ecgCanvas.width = width;
                ecgCanvas.height = height;
                initBuffer();
            }
        });

        // Parameters
        let bpm = parseInt(bpmSlider.value);
        let noiseLevel = parseInt(noiseSlider.value);
        let currentPreset = 'normal'; // normal, tachycardia, v-fib, flatline

        // Sweep variables
        let sweepX = 0;
        const sweepSpeed = 3; // pixels per frame
        let buffer = [];
        
        function initBuffer() {
            buffer = new Array(width).fill(height / 2);
        }
        initBuffer();

        // Control events
        bpmSlider.addEventListener('input', (e) => {
            bpm = parseInt(e.target.value);
            bpmVal.textContent = `${bpm} BPM`;
            hudBpm.textContent = bpm;
            
            // Adjust presets based on sliders if changed
            if (bpm > 100 && currentPreset === 'normal') {
                updatePresetUI('tachycardia');
            } else if (bpm <= 100 && currentPreset === 'tachycardia') {
                updatePresetUI('normal');
            }
        });

        noiseSlider.addEventListener('input', (e) => {
            noiseLevel = parseInt(e.target.value);
            noiseVal.textContent = `${noiseLevel} μV`;
        });

        function updatePresetUI(preset) {
            currentPreset = preset;
            presetButtons.forEach(btn => {
                if (btn.getAttribute('data-preset') === preset) {
                    btn.classList.add('active');
                } else {
                    btn.classList.remove('active');
                }
            });
            
            if (preset === 'normal') {
                hudStatus.textContent = 'NORMAL';
                hudStatus.style.color = 'var(--accent-green)';
            } else if (preset === 'tachycardia') {
                hudStatus.textContent = 'SINUS TACHY';
                hudStatus.style.color = '#ffb300';
            } else if (preset === 'v-fib') {
                hudStatus.textContent = 'V-FIB RHYTHM';
                hudStatus.style.color = '#ff1744';
            } else if (preset === 'flatline') {
                hudStatus.textContent = 'ASYSTOLE';
                hudStatus.style.color = '#ff1744';
            }
        }

        presetButtons.forEach(button => {
            button.addEventListener('click', (e) => {
                const preset = e.target.getAttribute('data-preset');
                updatePresetUI(preset);

                // Modify sliders to match presets
                if (preset === 'normal') {
                    bpm = 72;
                    bpmSlider.value = 72;
                    bpmVal.textContent = '72 BPM';
                    hudBpm.textContent = '72';
                } else if (preset === 'tachycardia') {
                    bpm = 135;
                    bpmSlider.value = 135;
                    bpmVal.textContent = '135 BPM';
                    hudBpm.textContent = '135';
                } else if (preset === 'flatline') {
                    bpm = 0;
                    bpmSlider.value = 40;
                    bpmVal.textContent = '0 BPM';
                    hudBpm.textContent = '0';
                } else if (preset === 'v-fib') {
                    bpm = 160;
                    bpmSlider.value = 160;
                    bpmVal.textContent = 'N/A';
                    hudBpm.textContent = '---';
                }
            });
        });

        // ECG wave generation maths
        let lastTime = 0;
        let heartPhase = 0; // 0 to 1

        function getEcgY(t) {
            if (currentPreset === 'flatline') {
                return 0; // Flat line
            }

            if (currentPreset === 'v-fib') {
                // Ventricular fibrillation: completely chaotic and fast sinusoidal waves
                const wave1 = Math.sin(t * 0.05) * 20;
                const wave2 = Math.sin(t * 0.12) * 12;
                const wave3 = Math.cos(t * 0.23) * 6;
                return wave1 + wave2 + wave3;
            }

            // Normal and Tachycardia use standard heartbeat shape
            // Calculate beat duration in ms
            const beatDuration = (60 / bpm) * 1000;
            
            // Current beat phase (0 to 1)
            const phase = (t % beatDuration) / beatDuration;
            
            let amplitude = 0;

            // Generate standard ECG component phases
            // Isoelectric (flat) -> P wave -> Isoelectric -> QRS complex -> T wave -> Isoelectric
            if (phase >= 0.05 && phase < 0.15) {
                // P wave: rounded positive deflection
                const pPhase = (phase - 0.05) / 0.1;
                amplitude = 8 * Math.sin(pPhase * Math.PI);
            } 
            else if (phase >= 0.20 && phase < 0.22) {
                // Q wave: small downward dip
                const qPhase = (phase - 0.20) / 0.02;
                amplitude = -6 * Math.sin(qPhase * Math.PI);
            }
            else if (phase >= 0.22 && phase < 0.25) {
                // R wave: major upward spike
                const rPhase = (phase - 0.22) / 0.03;
                amplitude = 60 * Math.sin(rPhase * Math.PI);
            }
            else if (phase >= 0.25 && phase < 0.28) {
                // S wave: major downward spike
                const sPhase = (phase - 0.25) / 0.03;
                amplitude = -18 * Math.sin(sPhase * Math.PI);
            }
            else if (phase >= 0.38 && phase < 0.52) {
                // T wave: medium rounded upward curve
                const tPhase = (phase - 0.38) / 0.14;
                amplitude = 14 * Math.sin(tPhase * Math.PI);
            }

            // Apply scaling factors based on Tachycardia vs Normal
            if (currentPreset === 'tachycardia') {
                amplitude = amplitude * 0.85; // Slight reduction in amplitude at high heart rates
            }

            return amplitude;
        }

        // Draw loop
        function draw(timestamp) {
            if (!lastTime) lastTime = timestamp;
            const delta = timestamp - lastTime;
            
            // Calculate new points to draw based on sweepSpeed
            for (let i = 0; i < sweepSpeed; i++) {
                const currentX = (sweepX + i) % width;
                
                // Base ECG value + high frequency noise
                const timeParam = timestamp + (currentX * (1000 / width));
                const ecgValue = getEcgY(timeParam);
                
                // Noise factor
                const noise = (Math.random() - 0.5) * noiseLevel * 0.6;
                
                // Map to canvas coordinates (center vertical is baseline)
                const targetY = (height / 2) - ecgValue + noise;
                
                // Write into buffer
                buffer[currentX] = targetY;
            }

            // Move sweep bar forward
            sweepX = (sweepX + sweepSpeed) % width;

            // Render Canvas
            ctx.clearRect(0, 0, width, height);

            // Draw ECG trace line with trailing opacity or gradient
            ctx.lineWidth = 2.5;
            
            // Create gradient color for bio line (Teal to Green)
            let strokeColor = 'rgba(0, 242, 254, 0.9)';
            if (currentPreset === 'v-fib') {
                strokeColor = 'rgba(255, 23, 68, 0.9)';
            } else if (currentPreset === 'flatline') {
                strokeColor = 'rgba(255, 23, 68, 0.8)';
            } else if (currentPreset === 'tachycardia') {
                strokeColor = 'rgba(255, 179, 0, 0.9)';
            }
            
            ctx.shadowBlur = 8;
            ctx.shadowColor = strokeColor;
            
            // Draw in two segments: before the sweep line and after the sweep line
            // This leaves a clean 30px black gap representing the moving monitor head
            const gapWidth = 40;
            
            ctx.beginPath();
            let firstPoint = true;
            
            for (let x = 0; x < width; x++) {
                // Calculate distance to sweep line
                const distToSweep = (x - sweepX + width) % width;
                
                if (distToSweep < gapWidth) {
                    // Do not draw, this is the sweeping gap
                    if (!firstPoint) {
                        ctx.stroke();
                        ctx.beginPath();
                        firstPoint = true;
                    }
                    continue;
                }

                if (firstPoint) {
                    ctx.moveTo(x, buffer[x]);
                    firstPoint = false;
                } else {
                    ctx.lineTo(x, buffer[x]);
                }
            }
            ctx.stroke();

            // Draw active sweep laser header dot
            ctx.shadowBlur = 15;
            ctx.fillStyle = strokeColor;
            ctx.beginPath();
            ctx.arc(sweepX, buffer[sweepX], 4, 0, Math.PI * 2);
            ctx.fill();
            
            // Reset shadows
            ctx.shadowBlur = 0;

            requestAnimationFrame(draw);
        }

        // Run animation
        requestAnimationFrame(draw);
    }

    // 6. Project Card Filtering Logic
    const filterButtons = document.querySelectorAll('.filter-btn');
    const projectCards = document.querySelectorAll('.project-card');

    if (filterButtons.length > 0 && projectCards.length > 0) {
        filterButtons.forEach(button => {
            button.addEventListener('click', (e) => {
                // Remove active class from all buttons
                filterButtons.forEach(btn => btn.classList.remove('active'));
                // Add active to current
                e.target.classList.add('active');

                const filterValue = e.target.getAttribute('data-filter');

                projectCards.forEach(card => {
                    const category = card.getAttribute('data-category');
                    if (filterValue === 'all' || category === filterValue) {
                        card.style.display = 'flex';
                        setTimeout(() => {
                            card.style.opacity = '1';
                            card.style.transform = 'scale(1)';
                        }, 50);
                    } else {
                        card.style.opacity = '0';
                        card.style.transform = 'scale(0.95)';
                        setTimeout(() => {
                            card.style.display = 'none';
                        }, 300);
                    }
                });
            });
        });
    }

    // 7. Hero Ambient Grid Canvas Animation
    const heroGridCanvas = document.getElementById('heroGridCanvas');
    if (heroGridCanvas) {
        const ctx = heroGridCanvas.getContext('2d');
        let w = heroGridCanvas.offsetWidth;
        let h = heroGridCanvas.offsetHeight;
        heroGridCanvas.width = w;
        heroGridCanvas.height = h;

        window.addEventListener('resize', () => {
            w = heroGridCanvas.offsetWidth;
            h = heroGridCanvas.offsetHeight;
            heroGridCanvas.width = w;
            heroGridCanvas.height = h;
        });

        // Particle system
        const particles = [];
        const maxParticles = 40;

        for (let i = 0; i < maxParticles; i++) {
            particles.push({
                x: Math.random() * w,
                y: Math.random() * h,
                size: Math.random() * 1.5 + 0.5,
                speedX: (Math.random() - 0.5) * 0.3,
                speedY: (Math.random() - 0.5) * 0.3,
                opacity: Math.random() * 0.5 + 0.2
            });
        }

        function animateHeroBg() {
            ctx.clearRect(0, 0, w, h);
            
            // Draw subtle lines connecting nearby particles
            ctx.lineWidth = 0.5;
            for (let i = 0; i < particles.length; i++) {
                const p1 = particles[i];
                p1.x += p1.speedX;
                p1.y += p1.speedY;

                // Bounce off edges
                if (p1.x < 0 || p1.x > w) p1.speedX *= -1;
                if (p1.y < 0 || p1.y > h) p1.speedY *= -1;

                ctx.fillStyle = `rgba(0, 242, 254, ${p1.opacity})`;
                ctx.beginPath();
                ctx.arc(p1.x, p1.y, p1.size, 0, Math.PI * 2);
                ctx.fill();

                for (let j = i + 1; j < particles.length; j++) {
                    const p2 = particles[j];
                    const dist = Math.hypot(p1.x - p2.x, p1.y - p2.y);
                    if (dist < 120) {
                        const alpha = (1 - (dist / 120)) * 0.1;
                        ctx.strokeStyle = `rgba(0, 242, 254, ${alpha})`;
                        ctx.beginPath();
                        ctx.moveTo(p1.x, p1.y);
                        ctx.lineTo(p2.x, p2.y);
                        ctx.stroke();
                    }
                }
            }
            requestAnimationFrame(animateHeroBg);
        }
        animateHeroBg();
    }

    // 8. Contact Form Success Animation
    const contactForm = document.getElementById('contactForm');
    if (contactForm) {
        contactForm.addEventListener('submit', (e) => {
            e.preventDefault();
            
            const submitBtn = contactForm.querySelector('.form-submit-btn');
            const originalText = submitBtn.textContent;
            
            submitBtn.disabled = true;
            submitBtn.textContent = 'Transmitting Message...';
            submitBtn.style.background = 'linear-gradient(135deg, var(--accent-violet) 0%, var(--accent-cyan) 100%)';
            
            // Simulate API request
            setTimeout(() => {
                submitBtn.textContent = 'Secure Message Transmitted ✓';
                submitBtn.style.background = 'linear-gradient(135deg, var(--accent-green) 0%, var(--accent-green) 100%)';
                
                alert('Thank you! Your message has been sent successfully. Sakthi will get back to you shortly.');
                contactForm.reset();
                
                setTimeout(() => {
                    submitBtn.disabled = false;
                    submitBtn.textContent = originalText;
                    submitBtn.style.background = 'linear-gradient(135deg, var(--accent-cyan) 0%, var(--accent-green) 100%)';
                }, 3000);
            }, 1500);
        });
    }
});
