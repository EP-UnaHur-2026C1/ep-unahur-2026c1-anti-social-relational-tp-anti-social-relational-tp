const schemaValidator = (schema) => {
  return (req, res, next) => {
    const mensajesEnEspañol = {
      
      "string.base": "El campo {#label} debe ser un texto.",
      "string.empty": "El campo {#label} no puede estar vacío.",
      "string.min": "El campo {#label} debe tener al menos {#limit} caracteres.",
      "string.max": "El campo {#label} no puede superar los {#limit} caracteres.",
      "string.email": "El campo {#label} debe ser un correo electrónico válido.",
      
      
      "number.base": "El campo {#label} debe ser un número.",
      "number.integer": "El campo {#label} debe ser un número entero.",
      "number.min": "El campo {#label} debe ser mayor o igual a {#limit}.",
      "number.max": "El campo {#label} debe ser menor o igual a {#limit}.",
      
      
      "any.required": "El campo {#label} es obligatorio."
    };

    const result = schema.validate(req.body, {
      abortEarly: false,
      messages: mensajesEnEspañol,
    });

    if (result.error) {
      return res.status(400).json({
        errores: result.error.details.map((e) => ({
          atributo: e.path.join("."),
          error: e.message, 
        })),
      });
    }

    req.body = result.value;
    next();
  };
};

module.exports = schemaValidator;