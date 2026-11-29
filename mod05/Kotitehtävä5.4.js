const form = document.querySelector("form");

form.addEventListener("submit", async function(event) {

    event.preventDefault();

    const value_from_input = document.querySelector("#query").value;

    const response = await fetch(
        `https://api.tvmaze.com/search/shows?q=${encodeURIComponent(value_from_input)}`
    );

    const data = await response.json();

    const results = document.querySelector("#results");

    results.innerHTML = '';

    data.forEach(function(tvShow) {

        const article = document.createElement("article");

        const name = tvShow.show.name;
        const url = tvShow.show.url;
        const image = tvShow.show.image
            ? tvShow.show.image.medium
            : "https://placehold.co/210x295?text=Not%20Found";
        const summary = tvShow.show.summary;

        article.innerHTML = `
            <h2>${name}</h2>

            <a href="${url}" target="_blank">
                Lisätietoja sarjasta
            </a>

            <br>

            <img src="${image || ''}" alt="${name}">

            <div>${summary || 'Tiivistelmää ei ole saatavilla.'}</div>
        `;

        results.appendChild(article);

    });

});