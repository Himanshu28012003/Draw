import { NextFunction, Request, Response } from "express";
import jwt from "jsonwebtoken";
import { JWT_SECRET } from "@repo/backend-common/config";


export const authMiddleware=(req:Request,res:Response,next:NextFunction)=>{
    const token=req.headers["authorization"]??"";

    if(!token){
        res.status(401).json({
            message: "Unauthorized"
        });
        return;
    }
    const decodedToken=jwt.verify(token, JWT_SECRET) 
    if(decodedToken){
        // @ts-ignore
        req.userId=decodedToken.userId;
        next();
    }
    else{
        res.status(401).json({
            message: "Unauthorized"
        });
    }
}