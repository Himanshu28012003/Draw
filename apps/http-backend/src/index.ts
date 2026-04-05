import express from 'express';
import cors from 'cors';
import jwt  from 'jsonwebtoken';
import { CreateUserSchema ,SignInSchema,CreateRoomSchema} from '@repo/common/types';
import { prismaClient } from '@repo/db/client';
import bcrypt from 'bcryptjs';
import { JWT_SECRET } from '@repo/backend-common/config';
import { authMiddleware } from './middleware';
const app = express();
const port = 3001;

app.use(express.json());
app.use(cors());

app.post("/signup", async(req, res) => {
    const parsedData=CreateUserSchema.safeParse(req.body);
    if (!parsedData.success) {
        console.log(parsedData.error);
        res.json({
            message: "Incorrect inputs"
        })
        return;
    }
    try{
        const hashedPassword = await bcrypt.hash(parsedData.data.password, 10);
        const user=await prismaClient.user.create({
            data:{
                name: parsedData.data.name,
                email: parsedData.data.email,
                password: hashedPassword
            }
        });
        res.json({
            message: "User created successfully",
             userId: user.id
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({
            message: "An error occurred while creating the user"
        });

    }
})
app.post("/signin", async(req, res) => {
    const parsedData=SignInSchema.safeParse(req.body);
    if (!parsedData.success) {
        console.log(parsedData.error);
        res.json({
            message: "Incorrect inputs"
        })
        return;
    }
    try {
        const user=await prismaClient.user.findFirst({
            where:{
                email: parsedData.data.username
            }
           
        });
        if(!user){
            res.json({
                message: "Invalid credentials"
            });
            return;
        }
        const hashedPassword=await bcrypt.compare(parsedData.data.password, user.password);
        if(!hashedPassword){
            res.json({
                message: "Invalid credentials"
            });
            return;
        }
        const token=jwt.sign({
            userId: user.id,
        },JWT_SECRET);

        res.json({
            message: "Signed in successfully",
            token: token
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({
            message: "An error occurred while signing in"
        });
    }

});
app.post("/room",authMiddleware,async(req, res) => {
    const parsedData=CreateRoomSchema.safeParse(req.body);
    if (!parsedData.success) {
        console.log(parsedData.error);
        res.json({
            message: "Incorrect inputs"
        })
        return;
    }
    //@ts-ignore
    const userId=req.userId;
    try{
        const room=await prismaClient.room.create({
            data:{
                slug: parsedData.data.slug,
                adminId: userId
            }
        });
        res.json({
            message: "Room created successfully",
            roomId: room.id
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({
            message: "An error occurred while creating the room"
        });
    }
});
app.get("/chats/:roomId", async (req, res) => {
    try {
        const roomId = Number(req.params.roomId);
        console.log(req.params.roomId);
        const messages = await prismaClient.chat.findMany({
            where: {
                roomId: roomId
            },
            orderBy: {
                id: "desc"
            },
            take: 1000
        });

        res.json({
            messages
        })
    } catch(e) {
        console.log(e);
        res.json({
            messages: []
        })
    }
});
app.get("/room/:slug", async (req, res) => {
    const slug = req.params.slug;
    const room = await prismaClient.room.findFirst({
        where: {
            slug
        }
    });

    res.json({
        room
    })
})


app.listen(port, () => {
    console.log(`HTTP backend running on http://localhost:${port}`);
});