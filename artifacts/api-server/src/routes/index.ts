import { Router, type IRouter } from "express";
import healthRouter from "./health";
import authRouter from "./auth";
import dashboardRouter from "./dashboard";
import creatorRouter from "./creator";
import socialRouter from "./social";
import campaignsRouter from "./campaigns";
import submissionsRouter from "./submissions";
import walletRouter from "./wallet";

const router: IRouter = Router();

router.use(healthRouter);
router.use(authRouter);
router.use(dashboardRouter);
router.use(creatorRouter);
router.use(socialRouter);
router.use(campaignsRouter);
router.use(submissionsRouter);
router.use(walletRouter);

export default router;
