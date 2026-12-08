import jwt from "jsonwebtoken"
import Veterinario from "../models/Veterinario.js"

const crearTokenJWT = (id, rol) => {
    return jwt.sign({ id, rol }, process.env.JWT_SECRET, { expiresIn: "1d" })
 }

 const verificarTokenJWT = async (req, res, next) => {
        try {
        // Obtener el token desde la cabecera
        // authorization = Bearer ABCD12345
            const { authorization } = req.headers

        if (!authorization) return res.status(401).json({ msg: "Acceso denegado: token no proporcionado" })

        // authorization = Bearer ABCD12345
        // [Bearer ABCD12345]
        // ABCD12345
        // token = ABCD12345
        const token = authorization.split(" ")[1]//Separa la contraseña

        const { id, rol } = jwt.verify(token,process.env.JWT_SECRET)

        if (rol === "veterinario") {
        const veterinarioBDD = await Veterinario.findById(id).select("-password").lean()
        if (!veterinarioBDD) return res.status(401).json({ msg: "Usuario no encontrado"})
        // Otorgarle el gafete
        req.veterinarioHeader = veterinarioBDD
        next()
        }        
    } catch (error) {
        console.log(error)
        return res.status(401).json({ msg: `Token invalido o expirado - ${error}` })
    }
}
export
{
    crearTokenJWT,verificarTokenJWT
}