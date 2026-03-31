import { Router, type IRouter } from "express";
import healthRouter from "./health";
import authRouter from "./auth";
import dashboardRouter from "./dashboard";
import creatorRouter from "./creator";
import socialRouter from "./social";
import campaignsRouter from "./campaigns";

const router: IRouter = Router();

router.use(healthRouter);
router.use(authRouter);
router.use(dashboardRouter);
router.use(creatorRouter);
router.use(socialRouter);
router.use(campaignsRouter);

export default router;
