export default class CustomError extends Error {
    public isOperational: boolean = true;

    constructor(
        message: string,
        public statusCode: number,
        public validationError?: Record<string, string>,
    ) {
        super(message);

        Object.setPrototypeOf(this, new.target.prototype);

        this.name = this.constructor.name;

        Error.captureStackTrace(this, this.constructor);
    }
}
