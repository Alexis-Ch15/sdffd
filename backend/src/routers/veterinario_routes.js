import {Router} from 'express'

import { confirmarMail, registro,recuperarPassword, comprobarPassword, crearNuevoPassword, login, perfil, } from '../controllers/veterinario_controller.js'
import { verificarTokenJWT } from '../middlewares/JWT.js'

const router = Router()

//Rutas publicas
router.post('/registro', registro)
router.get('/confirmar/:token',confirmarMail)
router.post('/recuperarPassword',recuperarPassword)
router.get('/recuperarPassword/:token',comprobarPassword)
router.post('/nuevoPassword/:token',crearNuevoPassword)


router.post('/veterinario/login',login)//Login

//Rutas privadas
router.get('/perfil',verificarTokenJWT,perfil)

export default router