import AuthService from "../services/auth.service.js";

class AuthController {

    // REGISTER
    static async register(req, res, next) {
        try {
            const result = await AuthService.register(req.body);

            res.status(201).json({
                success: true,
                message: "Registration successful",
                data: result
            });

        } catch (error) {
            next(error);
        }
    }

    // LOGIN
    static async login(req, res, next) {
        try {
            const result = await AuthService.login(req.body);

            res.status(200).json({
                success: true,
                message: "Login successful",
                data: result
            });

        } catch (error) {
            next(error);
        }
    }

    //me
    static me(req, res){
        res.status(200).json({
        success: true,
        message: "Authenticated user",
        data: {
            user: req.user
        }
    });
    }

}

export default AuthController;