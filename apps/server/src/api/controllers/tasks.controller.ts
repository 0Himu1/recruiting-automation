import { Request, Response } from 'express';
import Task from '../../models/Task.model';

export const getTaskById = async (req: Request, res: Response) => {
	try {
		const task = await Task.findById(req.params.taskId);
		if (!task) {
			return res.status(404).json({ success: false, error: 'Task not found' });
		}

		res.json({
			success: true,
			data: {
				taskId: task._id,
				status: task.status,
				result: task.result,
				error: task.error,
			},
		});
	} catch (error) {
		res.status(500).json({ success: false, error: 'Internal server error' });
	}
};
