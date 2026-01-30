document.addEventListener('DOMContentLoaded', () => {
    const form = document.getElementById('jokeForm');
    const radioCustom = document.getElementById('catCustom');
    const checks = document.querySelectorAll('input[name="categories"]');

    // Manejo de categorías Custom
    document.getElementsByName('categoryMode').forEach(r => {
        r.addEventListener('change', () => {
            checks.forEach(c => c.disabled = !radioCustom.checked);
        });
    });

    form.addEventListener('submit', async (e) => {
        e.preventDefault();
        const formData = new FormData(form);
        const payload = {};

        // Recopilar datos (Checkboxes múltiples como Array)
        formData.forEach((value, key) => {
            if (payload[key]) {
                if (!Array.isArray(payload[key])) payload[key] = [payload[key]];
                payload[key].push(value);
            } else {
                payload[key] = value;
            }
        });

        const jokeBox = document.getElementById('jokeBox');
        document.getElementById('resultContainer').style.display = "block";
        jokeBox.innerHTML = "Cargando...";

        try {
            const res = await fetch('/', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(payload)
            });

            const data = await res.json();

            if (data.error) {
                jokeBox.innerHTML = `<p class="error">${data.message}</p>`;
            } else {
                // Mostrar URL Generada
                let html = `<div class="url-display"><strong>URL:</strong> <code>${data.fullUrl}</code></div><hr>`;
                
                // Mostrar cada broma
                data.jokes.forEach((j, i) => {
                    const content = j.type === 'single' 
                        ? `<p>${j.joke}</p>` 
                        : `<p><strong>Q:</strong> ${j.setup}</p><p><strong>A:</strong> ${j.delivery}</p>`;
                    
                    html += `
                        <div class="joke-item">
                            <small>#${i + 1} - ${j.category}</small>
                            ${content}
                        </div>`;
                });
                jokeBox.innerHTML = html;
            }
        } catch (err) {
            jokeBox.innerHTML = "Error crítico de servidor.";
        }
    });
});