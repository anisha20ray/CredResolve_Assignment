import { Router } from "express";
import { asyncHandler } from "../asyncHandler.js";
import { requireRole } from "../../auth.js";
import * as controller from "../controllers/caseController.js";

const router = Router();

router.get("/", asyncHandler(controller.listCases));
router.get("/:id", asyncHandler(controller.getCase));
router.post("/", asyncHandler(controller.createCase));
router.post("/:id/messages", asyncHandler(controller.addMessage));

router.post("/:id/submit-approval", requireRole("operator", "administrator"), asyncHandler(controller.submitApproval));
router.post("/:id/approve", requireRole("reviewer", "administrator"), asyncHandler(controller.approveCase));
router.post("/:id/reject", requireRole("reviewer", "administrator"), asyncHandler(controller.rejectCase));
router.post("/:id/validate", requireRole("operator", "reviewer", "administrator"), asyncHandler(controller.validateCase));
router.post("/:id/tickets", requireRole("operator", "administrator"), asyncHandler(controller.createTicket));
router.post("/:id/follow-ups", requireRole("operator", "administrator"), asyncHandler(controller.createFollowUp));
router.patch("/:id/tickets/:ticketId", requireRole("operator", "administrator"), asyncHandler(controller.updateTicket));
router.post("/:id/follow-ups/:followUpId/complete", requireRole("operator", "administrator"), asyncHandler(controller.completeFollowUp));
router.post("/:id/reopen", requireRole("operator", "reviewer", "administrator"), asyncHandler(controller.reopenCase));
router.patch("/:id/ownership", requireRole("operator", "administrator"), asyncHandler(controller.updateOwnership));
router.post("/:id/corrections", requireRole("reviewer", "administrator"), asyncHandler(controller.addCorrection));
router.post("/:id/status", requireRole("operator", "reviewer", "administrator"), asyncHandler(controller.changeStatus));

export default router;
