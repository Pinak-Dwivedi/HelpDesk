import mongoose from "mongoose";
import envConfig from "./env.config.js";

mongoose.set("toJSON", {
    virtuals: true,
    transform(doc, ret) {
        if (ret._id == null) return ret;

        const id = ret._id.toString();

        const copyRet = JSON.parse(JSON.stringify(ret));

        delete copyRet._id;
        delete copyRet.__v;
        return { id, ...copyRet };
    },
});

mongoose.set("toObject", {
    virtuals: true,
    transform(doc, ret) {
        if (ret._id == null) return ret;

        const id = ret._id.toString();

        const copyRet = JSON.parse(JSON.stringify(ret));

        delete copyRet._id;
        delete copyRet.__v;
        return { id, ...copyRet };
    },
});

mongoose
    .connect(envConfig.dbURI)
    .then((val) => {
        console.log("Connted to database!");
    })
    .catch((error) => {
        console.error("Failed to connect database!", error);
    });
