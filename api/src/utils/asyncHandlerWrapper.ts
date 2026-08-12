import type { Request, Response, NextFunction } from "express";

export default function asyncHandlerWrapper(
    func: (req: Request, res: Response, next: NextFunction) => Promise<any>,
) {
    return (req: Request, res: Response, next: NextFunction) => {
        func(req, res, next).catch(next);
    };
}
