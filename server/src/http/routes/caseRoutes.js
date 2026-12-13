import { Router } from "express";
import * as cases from "../../services/caseService.js";
import { asyncHandler } from "../asyncHandler.js";
import { requireRole } from "../../auth.js";

const router = Router();

router.get("/", asyncHandler(async (_req, res) => res.json(await cases.list())));
router.get("/:id", asyncHandler(async (req, res) => res.json(await cases.get(req.params.id))));
router.post("/", asyncHandler(async (req, res) => res.status(201).json(await cases.create(req.body || {}))));
router.post("/:id/messages", asyncHandler(async (req, res) => res.json(await cases.addMessage(req.params.id, req.body?.message))));

router.post("/:id/submit-approval", requireRole("operator", "administrator"), asyncHandler(async (req, res) => res.json(await cases.submitApproval(req.params.id, req.actor))));
router.post("/:id/approve", requireRole("reviewer", "administrator"), asyncHandler(async (req, res) => res.json(await cases.approve(req.params.id, req.actor))));
router.post("/:id/reject", requireRole("reviewer", "administrator"), asyncHandler(async (req, res) => res.json(await cases.reject(req.params.id, req.actor, req.body?.reason))));
router.post("/:id/validate", requireRole("operator", "reviewer", "administrator"), asyncHandler(async (req, res) => res.json(await cases.validate(req.params.id))));
router.post("/:id/tickets", requireRole("operator", "administrator"), asyncHandler(async (req, res) => res.status(201).json(await cases.createTicket(req.params.id, req.body))));
router.post("/:id/follow-ups", requireRole("operator", "administrator"), asyncHandler(async (req, res) => res.status(201).json(await cases.createFollowUp(req.params.id, req.body))));
router.patch("/:id/tickets/:ticketId", requireRole("operator", "administrator"), asyncHandler(async (req, res) => res.json(await cases.updateTicket(req.params.id, req.params.ticketId, req.body?.status))));
router.post("/:id/follow-ups/:followUpId/complete", requireRole("operator", "administrator"), asyncHandler(async (req, res) => res.json(await cases.completeFollowUp(req.params.id, req.params.followUpId))));
router.post("/:id/reopen", requireRole("operator", "reviewer", "administrator"), asyncHandler(async (req, res) => res.json(await cases.reopen(req.params.id, req.body?.reason))));
router.patch("/:id/ownership", requireRole("operator", "administrator"), asyncHandler(async (req, res) => res.json(await cases.updateOwnership(req.params.id, req.body))));
router.post("/:id/corrections", requireRole("reviewer", "administrator"), asyncHandler(async (req, res) => res.status(201).json(await cases.addCorrection(req.params.id, req.actor, req.body?.correction))));
router.post("/:id/status", requireRole("operator", "reviewer", "administrator"), asyncHandler(async (req, res) => res.json(await cases.changeStatus(req.params.id, req.body?.status))));

export default router;
