import connectDB from "./config/mongodb.js";
import "dotenv/config";
import app from "./server.js";

const PORT = process.env.PORT || 4000;
connectDB();
app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
});
