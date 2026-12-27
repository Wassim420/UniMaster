const { Model } = require('objection');

class QuizAttempt extends Model {
    static get tableName() {
        return 'quiz_attempts';
    }

    static get idColumn() {
        return 'id';
    }

    static get jsonSchema() {
        return {
            type: 'object',
            required: ['student_id', 'quiz_id'],
            properties: {
                id: { type: 'string', format: 'uuid' },
                student_id: { type: 'string', format: 'uuid' },
                quiz_id: { type: 'string', format: 'uuid' },
                start_time: { type: 'string', format: 'date-time' },
                end_time: { type: ['string', 'null'], format: 'date-time' },
                total_time: { type: ['integer', 'null'], minimum: 0 },
                score: { type: 'integer', minimum: 0, default: 0 },
                percentage: { type: 'number', minimum: 0, maximum: 100, default: 0 },
                is_completed: { type: 'boolean', default: false },
                answers: { type: ['object', 'null'] },
                ip_address: { type: ['string', 'null'] },
                user_agent: { type: ['string', 'null'] }
            }
        };
    }

    static get relationMappings() {
        const User = require('./User');
        const Quiz = require('./Quiz');

        return {
            student: {
                relation: Model.BelongsToOneRelation,
                modelClass: User,
                join: {
                    from: 'quiz_attempts.student_id',
                    to: 'users.id'
                }
            },
            quiz: {
                relation: Model.BelongsToOneRelation,
                modelClass: Quiz,
                join: {
                    from: 'quiz_attempts.quiz_id',
                    to: 'quizzes.id'
                }
            }
        };
    }

    // Virtual properties
    get formattedDuration() {
        if (this.total_time === null) return 'N/A';
        
        const minutes = Math.floor(this.total_time / 60);
        const seconds = this.total_time % 60;
        return `${minutes}:${seconds.toString().padStart(2, '0')}`;
    }

    // Methods
    async $beforeInsert() {
        this.start_time = new Date().toISOString();
    }

    // Static methods
    static findByStudentAndQuiz(studentId, quizId) {
        return this.query()
            .where('student_id', studentId)
            .where('quiz_id', quizId)
            .orderBy('start_time', 'desc');
    }

    static async startAttempt(studentId, quizId, ipAddress = null, userAgent = null) {
        return this.query().insert({
            student_id: studentId,
            quiz_id: quizId,
            ip_address: ipAddress,
            user_agent: userAgent
        });
    }

    async complete(answers, score, percentage) {
        const endTime = new Date();
        return this.$query().patchAndFetch({
            answers,
            score,
            percentage,
            is_completed: true,
            end_time: endTime.toISOString(),
            total_time: Math.floor((endTime - new Date(this.start_time)) / 1000)
        });
    }

    static async getUserQuizHistory(userId, limit = 10, offset = 0) {
        return this.query()
            .where('student_id', userId)
            .where('is_completed', true)
            .withGraphFetched('[quiz.course]')
            .orderBy('end_time', 'desc')
            .limit(limit)
            .offset(offset);
    }

    static async getQuizLeaderboard(quizId, limit = 10) {
        return this.query()
            .where('quiz_id', quizId)
            .where('is_completed', true)
            .withGraphFetched('student(publicName)')
            .modifiers({ publicName: (query) => query.select('id', 'first_name', 'last_name') })
            .orderBy('percentage', 'desc')
            .orderBy('total_time', 'asc')
            .limit(limit);
    }
}

module.exports = QuizAttempt;