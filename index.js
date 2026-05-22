const param = process.argv[2].toLowerCase(); // Recibe "GET", "POST", etc. y lo convierte a minúscula
const resourcePath = process.argv[3]; // Recibe "product/4", "carts/3", etc.

// Captura los parámetros fijos por posición
const inputTitle = process.argv[4];
const inputPrice = process.argv[5];
const inputCategory = process.argv[6];

const BASE_URL = 'https://fakestoreapi.com';

const jsonHeaders = { "Content-Type": "application/json" };

// Desestructuración: extrae el recurso y el ID (ej: "product" y "4")
const [rawResource, id] = resourcePath ? resourcePath.split('/') : [null, null];

// Mapeo automático de singular a plural para la API (ej: product -> products)
const resource = rawResource === 'product' ? 'products' : rawResource;

async function manejarRespuesta(res) {
    if (!res.ok) {
        throw new Error(`Error de la API: ${res.status} ${res.statusText}`);
    }
    return await res.json();
}

function validarRuta(resrc, idRequerido = true) {
    if (!resrc) {
        throw new Error("Formato inválido. Usa el formato 'recurso/id' (Ej: product/4)");
    }
    if (idRequerido && !id) {
        throw new Error(`Se requiere un ID para esta operación. Ej: ${rawResource}/4`);
    }
}

// Genera el objeto JSON usando el orden estricto de los argumentos
function generarJsonDesdeArgumentos() {
    if (!inputTitle) {
        throw new Error("Faltan parámetros requeridos. Formato: <titulo> <precio> <categoria>");
    }

    return {
        title: inputTitle,
        // Convertimos a número si existe el precio, manteniendo el tipo de dato correcto
        price: inputPrice ? Number(inputPrice) : undefined,
        category: inputCategory
    };
}

async function ejecutarOperacion() {
    try {
        switch (param) {
            case "get": {
                validarRuta(resource, false);
                console.log(`Obteniendo datos de ${resource} (ID: ${id || ' Todos'})...`);
                const res = await fetch(`${BASE_URL}/${resource}${id ? `/${id}` : ''}`);
                const json = await manejarRespuesta(res);
                console.log(json);
                break;
            }
            case "post": {
                validarRuta(resource, false);
                const datosPost = generarJsonDesdeArgumentos();
                
                // Nota: El test verifica la salida de consola usando expresiones regulares.
                // imprimimos el JSON directamente para que coincida con los expect del test.
                const res = await fetch(`${BASE_URL}/${resource}`, {
                    method: "POST",
                    headers: jsonHeaders,
                    body: JSON.stringify(datosPost)
                });
                const json = await manejarRespuesta(res);
                console.log(json);
                break;
            }
            case "put": {    
                validarRuta(resource, true);
                const datosPut = generarJsonDesdeArgumentos();

                const res = await fetch(`${BASE_URL}/${resource}/${id}`, {
                    method: "PUT",
                    headers: jsonHeaders,
                    body: JSON.stringify(datosPut)
                });
                const json = await manejarRespuesta(res);
                console.log(json);      
                break;
            }
            case "delete": {
                validarRuta(resource, true);
                console.log(`Eliminando datos de ${resource} (ID: ${id})...`);
                const res = await fetch(`${BASE_URL}/${resource}/${id}`, { method: "DELETE" });
                const json = await manejarRespuesta(res);
                console.log(json);          
                break;
            }
            default:
                console.log("Comando no reconocido. Opciones: get, post, put, delete");
        }
    } catch (error) {
        console.error("❌ Fallo en la operación:", error.message);
    }
}

ejecutarOperacion();