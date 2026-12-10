
const menuToggle = document.getElementById("menuToggle");
const navbar = document.getElementById("navbar");

menuToggle.addEventListener("click", () => {
    const isOpen = navbar.classList.toggle("show");

    menuToggle.setAttribute("aria-expanded", isOpen);

    menuToggle.innerHTML = isOpen
        ? '<i class="fa-solid fa-xmark"></i>'
        : '<i class="fa-solid fa-bars"></i>';
});



fetch('assets/js/home.json')



  .then(response => response.json())
  .then(json => {

    let events = ""

    for(let data of json){

          events+=`
          
          <div class="ecards">

        <div class="eimg"> <img src="${data.img}" alt=""></div>

        <div class="detail">
            <div class="date">
                <p>${data.eventdate}</p>
                <p>${data.eventmonth}</p>
            </div>

            <div class="event-name">
                <p><b>${data.eventname}</b></p>
                <p class="caption">${data.eventdescription}</p>
            </div>
        </div>

    </div>
    `
    }

    document.querySelector('.event-cards').innerHTML = events

    
  })

  

  fetch('assets/js/notifications.json')



  .then(response => response.json())
  .then(json => {

    let notification = ""

    for(let mess of json){

        notification +=` <div class="notification">
            <div class="ann-icon">
                <i class="fa-solid fa-bullhorn"></i></div>
                   <p>${mess.notification}</p>
                   <p class="ann-date">${mess.date}</p>
                   </div>`
    }

    document.querySelector('.ann-section').innerHTML = notification

    
  })