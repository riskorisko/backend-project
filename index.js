const express = require('express');
const app = express();
app.use(express.json());

// Simulovaná databáza
let recipes = [];
let ingredients = [];

// recipe/create
app.post('/recipe/create', (req, res) => {
  const dtoIn = req.body;
  const allowedKeys = ['name', 'description'];
  const inputKeys = Object.keys(dtoIn);

  // Warning: unsupportedKeys
  const unsupportedKeys = inputKeys.filter(key => !allowedKeys.includes(key));
  let warning = null;
  if (unsupportedKeys.length > 0) {
    warning = { 
      code: "unsupportedKeys", 
      unsupportedKeyList: unsupportedKeys 
    };
  }

  // Error: invalidDtoIn
  if (!dtoIn.name || typeof dtoIn.name !== 'string') {
    return res.status(400).json({
      error: "invalidDtoIn",
      message: "DtoIn is not valid.",
      invalidTypeKeyMap: typeof dtoIn.name !== 'string' ? { name: "must be string" } : {},
      missingKeyMap: !dtoIn.name ? { name: "is required" } : {}
    });
  }

  // Business Logic: Vytvorenie receptu
  const newRecipe = {
    id: Math.random().toString(36).substr(2, 9), // generovanie id
    name: dtoIn.name,
    description: dtoIn.description || ""
  };
  recipes.push(newRecipe);

  // Return: dtoOut
  res.status(201).json({
    ...newRecipe,
    uuAppErrorMap: warning ? { [warning.code]: warning } : {}
  });
});

// ingredient/create
app.post('/ingredient/create', (req, res) => {
  const { recipeId, name, amount, unit } = req.body;

  // Základne overenie prepojenia
  if (!recipeId || !name) {
    return res.status(400).json({ error: "invalidDtoIn", message: "recipeId and name are required." });
  }

  const newIngredient = {
    id: Math.random().toString(36).substr(2, 9),
    recipeId, // väzba na recept
    name,
    amount,
    unit
  };
  ingredients.push(newIngredient);
  res.status(201).json(newIngredient);
});

// POMOCNÉ ENDPOINTY
app.get('/recipe/list', (req, res) => res.json(recipes));
app.get('/ingredient/list', (req, res) => res.json(ingredients));

// Spustenie servera
const PORT = 3000;
app.listen(PORT, () => {
  console.log(`Server beží na http://localhost:${PORT}`);
});
