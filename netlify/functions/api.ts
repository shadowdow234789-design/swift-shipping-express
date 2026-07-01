import app from "../../api/boot";

export default async (req: Request) => {
  return app.fetch(req);
};
