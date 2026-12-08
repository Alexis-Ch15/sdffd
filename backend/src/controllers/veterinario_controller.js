import { sendMailToRecoveryPassword, sendMailToRegister } from "../helpers/sendMail.js"
import { crearTokenJWT } from "../middlewares/JWT.js"
import Veterinario from "../models/Veterinario.js"

const registro = async (req,res)=>{
    try {
        // PASO 1 
        const {email,password} = req.body
        // PASO 2 
        if (Object.values(req.body).includes("")) return res.status(400).json({msg:"Lo sentimos, debes llenar todos los campos"})
        const verificarEmailBDD = await Veterinario.findOne({email})
        if(verificarEmailBDD) return res.status(400).json({msg:"Lo sentimos, el email ya se encuentra registrado"})
        // PASO 3 
        const nuevoVeterinario = new Veterinario(req.body)
        nuevoVeterinario.password = await nuevoVeterinario.encryptPassword(password)
        
        const token = nuevoVeterinario.createToken()
        sendMailToRegister(email,token)
        
        await nuevoVeterinario.save()
        // PASO 4
        res.status(201).json({msg:"Revisa tu correo para confirmar tu cuenta"})

    } catch (error) {
        res.status(500).json({ msg: `❌ Error en el servidor - ${error}` })
    }
}

const confirmarMail = async(req,res)=>{
    try {
        //Paso1
        const {token} = req.params
        //Paso2
        const veterinarioBDD = await Veterinario.findOne({token})
        if(!veterinarioBDD) return res.status(404).json({
            msg:"Token invalido o cuenta ya confirmada"
        })
        //Paso3
        veterinarioBDD.token = null
        veterinarioBDD.confirmEmail = true
        await veterinarioBDD.save()
        //Paso4
        res.status(200).json({
            msg:"Cuenta confirmada correctamente"
        })
    } catch (error) {
        console.log(error)
    }
}
const recuperarPassword = async (req,res) => {
    try {

        //Paso 1
        const {email} = req.body

        //Paso 2
        if(!email) return res.status(404).json({
            msg:"Debes ingresar un correo electronico"
        })
        const veterinarioBDD = await Veterinario.findOne({email})
        if(!veterinarioBDD) return res.status(400).json({
            msg:"El usuario no se encuentra registrado"
        })
        //Paso 3
        const token = veterinarioBDD.createToken()
        veterinarioBDD.token = token
        await sendMailToRecoveryPassword(email,token)
        await veterinarioBDD.save()

    //Paso 4
    res.status(200).json({
        msg:"Revisa tu correo electronico para restablecer tu cuenta"
    })
    } catch (error) {
        console.log(error)
    }


}
const comprobarPassword = async (req,res) =>{
    try {
        //Paso 1
        const {token} = req.params
        
        //Paso 2
        const veterinarioBDD = await Veterinario.findOne({token})
        if(veterinarioBDD?.token !== token) return res.status(404).json({msg:"Lo sentimos, no se puede validar la cuenta"}) 
        //Paso 3
        //Paso 4
        res.status(200).json({msg:"Ya se puede crear tu nueva contrasenia"})
    } catch (error) {
        console.log(error)
    }
}
const crearNuevoPassword = async (req, res) => {
    try {
        const { password, confirmPassword } = req.body;
        const { token } = req.params;

        if (!password || !confirmPassword) {
            return res.status(400).json({ msg: "Lo sentimos, debes llenar todos los campos" });
        }

        if (password !== confirmPassword) {
            return res.status(400).json({ msg: "Lo sentimos, las contraseñas no coinciden" });
        }

        const veterinarioBDD = await Veterinario.findOne({ token });
        if (!veterinarioBDD) {
            return res.status(404).json({ msg: "Lo sentimos, no se puede validar la cuenta" });
        }

        veterinarioBDD.token = null;
        veterinarioBDD.password = await veterinarioBDD.encryptPassword(password);
        await veterinarioBDD.save();

        res.status(200).json({ msg: "Ya puedes iniciar sesión con tu nuevo password" });
    } catch (error) {
        console.log(error);
        res.status(500).json({ msg: "Error en el servidor" });
    }
};

const login = async (req,res) => {
    try {
        //Paso 1
        const {email,password} =req.body;
        //Paso 2
        if (Object.values(req.body).includes("")) return res.status(400).json({msg:"Lo sentimos, debes llenar todos los campos"})
        const veterinarioBDD = await Veterinario.findOne({email}).select("-status -__v")
        if (!veterinarioBDD) return res.status(404).json({ msg: "El usuario no se encuentra registrado" })
        if(!veterinarioBDD.confirmEmail) return res.status(403).json({msg:"Debes verificar tu cuenta antes de iniciar sesión"})
        const verificarPassword = await veterinarioBDD.matchPassword(password)
        if(!verificarPassword) return res.status(401).json({msg:"El password no es correcto"})
        //Paso 3
        const {nombre, apellido, direccion, telefono,_id, rol} = veterinarioBDD
        const token = crearTokenJWT(veterinarioBDD._id,veterinarioBDD.rol)

        res.status(200).json({
            token,
            rol,
            nombre,
            apellido,
            direccion,
            telefono,
            _id,
            email:veterinarioBDD.email
        })
        //Paso 4
    } catch (error) {
        res.status(500).json({msg:`Error en el servidor-${error}`})
    }
}
const perfil = (req,res)=>{
    try {
        //Paso1
        //Paso2
        //Paso3
        const {token,confirmEmail,createAt,updateAt,__v,...datosPerfil} = req.veterinarioHeader
        //Paso4
        res.status(200).json({datosPerfil})
    } catch (error) {
        res.status(500).json({msg:`Error del servidor - ${error}`})
    }
}

// Exportación nombrada
export {
    registro,
    confirmarMail,
    recuperarPassword,comprobarPassword,crearNuevoPassword,login,perfil
}