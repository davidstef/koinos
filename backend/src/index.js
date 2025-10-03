const express = require("express");
const morgan = require("morgan");
const itemsRouter = require("./routes/items");
const statsRouter = require("./routes/stats");
const cors = require("cors");
const { getCookie, notFound } = require("./middleware/errorHandler");

const app = express();
const port = process.env.PORT || 3001;

app.use(cors({ origin: "http://localhost:3000" }));
app.use(express.json());
app.use(morgan("dev"));

// Routes
app.use("/api/items", itemsRouter);
app.use("/api/stats", statsRouter);

// 404 mot Found
app.use("*", notFound);

// Keep original behavior but avoid starting a server in test env
if (require.main === module) {
  getCookie();
  app.listen(port, () =>
    console.log("Server is running on http://localhost:" + port)
  );
}

module.exports = app;
