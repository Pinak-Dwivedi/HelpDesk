import app from "./app";
import envConfig from "./config/env.config";

const server = app.listen(envConfig.port, () => {
    console.log(`🚀 HelpDesk server is listening on port ${envConfig.port}`);
});

process.on("unhandledRejection", (error: Error) => {
    console.log(error.name, error.message);

    server.close(() => {
        process.exit(1);
    });
});
