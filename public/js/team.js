document.addEventListener("componentsLoaded", () => {

    const teamData = [
        {
            section: "கிளை 1",
            members: [
                {
                    name: "S. கார்த்திக்",
                    designation: "கிளை கழக செயலாளர்",
                    phone: "9876543210",
                    image: "images/team1.jpg"
                },
                {
                    name: "R. யுவராஜ்",
                    designation: "கிளை கழக இணை செயலாளர்",
                    phone: "9876543211",
                    image: "images/team2.jpg"
                },
                {
                    name: "D. சிவக்குமார்",
                    designation: "கிளை கழக பொருளாளர்",
                    phone: "9876543212",
                    image: "images/team3.jpg"
                },
                {
                    name: "D. சௌந்தர்யா",
                    designation: "கிளை கழக துணை பொருளாளர்",
                    phone: "9876543213",
                    image: "images/team4.jpg"
                },
                {
                    name: "அபிகயில்",
                    designation: "கிளை கழக துணை செயலாளர்",
                    phone: "9876543214",
                    image: "images/team5.jpg"
                },
                {
                    name: "P. கார்த்திக்",
                    designation: "செயற்குழு உறுப்பினர்",
                    phone: "9876543215",
                    image: "images/team6.jpg"
                },
                {
                    name: "S. அருண் மேத்தா",
                    designation: "செயற்குழு உறுப்பினர்",
                    phone: "9876543216",
                    image: "images/team7.jpg"
                }
            ]
        },

        {
            section: "கிளை 2",
            members: [
                {
                    name: "A. ராஜா",
                    designation: "கிளை கழக செயலாளர்",
                    phone: "9876543220",
                    image: "images/team1.jpg"
                },
                {
                    name: "B. குமார்",
                    designation: "கிளை கழக இணை செயலாளர்",
                    phone: "9876543221",
                    image: "images/team2.jpg"
                },
                {
                    name: "C. ரவி",
                    designation: "கிளை கழக பொருளாளர்",
                    phone: "9876543222",
                    image: "images/team3.jpg"
                },
                {
                    name: "D. பிரியா",
                    designation: "கிளை கழக துணை பொருளாளர்",
                    phone: "9876543223",
                    image: "images/team4.jpg"
                },
                {
                    name: "E. லட்சுமி",
                    designation: "கிளை கழக துணை செயலாளர்",
                    phone: "9876543224",
                    image: "images/team5.jpg"
                },
                {
                    name: "F. அருண்",
                    designation: "செயற்குழு உறுப்பினர்",
                    phone: "9876543225",
                    image: "images/team6.jpg"
                },
                {
                    name: "G. விஜய்",
                    designation: "செயற்குழு உறுப்பினர்",
                    phone: "9876543226",
                    image: "images/team7.jpg"
                }
            ]
        }

    ];

    const wrapper = document.getElementById("teamWrapper");

    teamData.forEach(section => {

        let slide = `
            <div class="swiper-slide ">

                <div class="container">

                    <h3 class="text-center fw-bold mb-5">
                        ${section.section}
                    </h3>

                    <div class="row g-4 justify-content-center">
        `;

        section.members.forEach(member => {

            slide += `
                <div class="col-6 col-md-4 col-lg-3">

                    <div class="team-card card border-0 shadow-sm rounded-4 p-4 text-center bg-white h-100 mx-2">

                        <img src="${member.image}" class="team-photo" alt="${member.name}">

                        <h5>${member.name}</h5>

                        <span class="team-role">
                            ${member.designation}
                        </span>

                        <a href="tel:${member.phone}" class="team-contact">
                            <i class="fa-solid fa-phone"></i>
                            ${member.phone}
                        </a>

                    </div>

                </div>
            `;

        });

        slide += `
                    </div>

                </div>

            </div>
        `;

        wrapper.insertAdjacentHTML("beforeend", slide);

    });

    new Swiper(".teamSwiper", {

        slidesPerView: 1,

        slidesPerGroup: 1,

        spaceBetween: 30,

        loop: false,

        autoplay: {
            delay: 3500,
            disableOnInteraction: false
        },

        pagination: {
            el: ".swiper-pagination",
            clickable: true
        },

        navigation: {
            nextEl: ".swiper-button-next",
            prevEl: ".swiper-button-prev"
        }

    });

});