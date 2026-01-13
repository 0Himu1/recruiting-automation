import { Model, Document, FilterQuery, UpdateQuery, Types } from 'mongoose';

export abstract class BaseRepository<T extends Document> {
	constructor(protected readonly model: Model<T>) {}

	async create(data: Partial<T>): Promise<T> {
		const doc = new this.model(data);
		return await doc.save();
	}

	async findById(id: string): Promise<T | null> {
		if (!Types.ObjectId.isValid(id)) return null;
		return await this.model.findById(id).exec();
	}

	async findAll(filter: FilterQuery<T> = {}): Promise<T[]> {
		return await this.model.find(filter).exec();
	}

	async update(id: string, data: UpdateQuery<T>): Promise<T | null> {
		if (!Types.ObjectId.isValid(id)) return null;
		return await this.model.findByIdAndUpdate(id, data, { new: true }).exec();
	}

	async delete(id: string): Promise<boolean> {
		if (!Types.ObjectId.isValid(id)) return false;
		const result = await this.model.findByIdAndDelete(id).exec();
		return !!result;
	}
}
