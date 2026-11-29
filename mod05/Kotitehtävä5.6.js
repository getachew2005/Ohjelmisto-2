const form = document.querySelector("form");

form.addEventListener("submit", async function(event) {

    event.preventDefault();

    const value_from_input = document.querySelector("#query").value;

    const response = await fetch(
        `https://api.chucknorris.io/jokes/search?query=${encodeURIComponent(value_from_input)}`
    );

    const data = await response.json();

    const results = document.querySelector("#results");

    results.innerHTML = '';

    data.result.forEach(function(joke) {

        const article = document.createElement("article");

        article.innerHTML = `
            <p>${joke.value}</p>
        `;

        results.appendChild(article);

    });

});