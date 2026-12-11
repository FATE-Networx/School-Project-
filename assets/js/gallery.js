
const menuToggle = document.getElementById("menuToggle");
const navbar = document.getElementById("navbar");

menuToggle.addEventListener("click", () => {
    const isOpen = navbar.classList.toggle("show");

    menuToggle.setAttribute("aria-expanded", isOpen);

    menuToggle.innerHTML = isOpen
        ? '<i class="fa-solid fa-xmark"></i>'
        : '<i class="fa-solid fa-bars"></i>';
});

fetch('assets/js/gallery.json')
  .then(response => response.json())
  .then(json => {

    let html =""

    for(let data of json ){

        html+=`<div class="cards">
    
</div>`
    }

    document.querySelector('#main').innerHTML = html

    
  })


  // filter work 

  let fbtn = document.querySelector('.btn')

  

