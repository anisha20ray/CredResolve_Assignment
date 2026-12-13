import * as cases from "../../services/caseService.js";

export const listCases = async (_req, res) => res.json(await cases.list());
export const getCase = async (req, res) => res.json(await cases.get(req.params.id));
export const createCase = async (req, res) => res.status(201).json(await cases.create(req.body || {}));
export const addMessage = async (req, res) => res.json(await cases.addMessage(req.params.id, req.body?.message));

export const submitApproval = async (req, res) => res.json(await cases.submitApproval(req.params.id, req.actor));
export const approveCase = async (req, res) => res.json(await cases.approve(req.params.id, req.actor));
export const rejectCase = async (req, res) => res.json(await cases.reject(req.params.id, req.actor, req.body?.reason));
export const validateCase = async (req, res) => res.json(await cases.validate(req.params.id));
export const createTicket = async (req, res) => res.status(201).json(await cases.createTicket(req.params.id, req.body));
export const createFollowUp = async (req, res) => res.status(201).json(await cases.createFollowUp(req.params.id, req.body));
export const updateTicket = async (req, res) => res.json(await cases.updateTicket(req.params.id, req.params.ticketId, req.body?.status));
export const completeFollowUp = async (req, res) => res.json(await cases.completeFollowUp(req.params.id, req.params.followUpId));
export const reopenCase = async (req, res) => res.json(await cases.reopen(req.params.id, req.body?.reason));
export const updateOwnership = async (req, res) => res.json(await cases.updateOwnership(req.params.id, req.body));
export const addCorrection = async (req, res) => res.status(201).json(await cases.addCorrection(req.params.id, req.actor, req.body?.correction));
export const changeStatus = async (req, res) => res.json(await cases.changeStatus(req.params.id, req.body?.status));
