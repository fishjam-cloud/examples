export abstract class DomainError extends Error {
	code: string;
	statusCode: number;

	constructor(code: string, message: string, statusCode: number = 500) {
		super(message);
		this.code = code;
		this.statusCode = statusCode;
	}
}
export class GameRoomFullError extends DomainError {
	constructor() {
		super(
			'GAME_ROOM_FULL',
			'Room is full. Please wait for a spot or create a new room.',
			400,
		);
		this.name = 'GameRoomFullError';
	}
}

export class PlayerNotFoundError extends DomainError {
	constructor() {
		super('PLAYER_NOT_FOUND', 'This player is not in the room.', 404);
		this.name = 'PlayerNotFoundError';
	}
}

export class GameRoomNotFoundError extends DomainError {
	constructor() {
		super('GAME_ROOM_NOT_FOUND', 'This game room does not exist.', 404);
		this.name = 'GameRoomNotFoundError';
	}
}
