import {Router} from 'express'

import { confirmarMail, registro,recuperarPassword, comprobarPassword, crearNuevoPassword, } from '../controllers/veterinario_controller.js'

const router = Router()


router.post('/registro', registro)

router.get('/confirmar/:token',confirmarMail)

router.post('/recuperarPassword',recuperarPassword)
router.get('/recuperarPassword/:token',comprobarPassword)
router.post('/nuevoPassword/:token',crearNuevoPassword)

export default router