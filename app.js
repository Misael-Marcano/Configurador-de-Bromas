import express from 'express';
import axios from 'axios';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();

app.set('view engine', 'ejs');
app.use(express.static(path.join(__dirname, 'public')));
app.use(express.json());

app.get('/', (req, res) => res.render('index'));

app.post('/', async (req, res) => {
    try {
        const { 
            categoryMode, categories, language, blacklistFlags, 
            jokeType, contains, idRangeFrom, idRangeTo, amount 
        } = req.body;

        // 1. Determinar Categorías
        let categoryPath = "Any";
        if (categoryMode === "Custom" && categories) {
            categoryPath = Array.isArray(categories) ? categories.join(',') : categories;
        }

        // 2. Construir Parámetros (Limpieza profunda para evitar Error 400)
        const params = {};
        if (language) params.lang = language;
        if (amount && amount > 1) params.amount = amount;
        
        if (blacklistFlags && blacklistFlags.length > 0) {
            params.blacklistFlags = Array.isArray(blacklistFlags) ? blacklistFlags.join(',') : blacklistFlags;
        }

        if (jokeType && jokeType.length > 0) {
            params.type = Array.isArray(jokeType) ? jokeType.join(',') : jokeType;
        }

        if (contains && contains.trim() !== "") {
            params.contains = contains.trim();
        }

        // Rango de ID seguro
        params.idRange = `${idRangeFrom || 0}-${idRangeTo || 1361}`;

        // 3. Petición a la API
        const apiUrl = `https://v2.jokeapi.dev/joke/${categoryPath}`;
        const response = await axios.get(apiUrl, { params });

        // Si la API devuelve error interno (ej. no hay contenido)
        if (response.data.error) {
            return res.json({ error: true, message: response.data.additionalInfo || "No hay resultados." });
        }

        // 4. Normalizar la respuesta: Siempre devolvemos una lista de bromas
        const jokes = response.data.jokes ? response.data.jokes : [response.data];
        
        res.json({ 
            error: false, 
            jokes: jokes, 
            fullUrl: response.config.url + (Object.keys(params).length ? '?' + new URLSearchParams(params).toString() : '')
        });

    } catch (err) {
        console.error("Error API:", err.response?.data || err.message);
        res.status(500).json({ error: true, message: "Filtros incompatibles o error de conexión." });
    }
});

app.listen(3000, () => console.log("✅ Servidor en puerto 3000"));