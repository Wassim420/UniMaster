exports.up = async function up(knex) {
    const id = (table) => table.uuid('id').primary().defaultTo(knex.raw('gen_random_uuid()'));
    const reference = (table, column, target, onDelete = 'CASCADE') => (
        table.uuid(column).references('id').inTable(target).onDelete(onDelete).index()
    );

    await knex.schema.createTable('courses', (table) => {
        id(table);
        table.string('course_code', 20).notNullable().unique();
        table.string('title', 255).notNullable();
        table.text('description');
        reference(table, 'instructor_id', 'users', 'SET NULL');
        table.integer('credits').notNullable();
        table.enum('semester', ['Fall', 'Spring', 'Summer']).notNullable();
        table.integer('year').notNullable();
        table.string('department', 100);
        table.enum('difficulty_level', ['beginner', 'intermediate', 'advanced']);
        table.boolean('is_active').notNullable().defaultTo(true);
        table.timestamps(true, true);
    });

    await knex.schema.createTable('enrollments', (table) => {
        id(table);
        reference(table, 'student_id', 'users').notNullable();
        reference(table, 'course_id', 'courses').notNullable();
        table.timestamp('enrollment_date').notNullable().defaultTo(knex.fn.now());
        table.integer('progress_percentage').notNullable().defaultTo(0);
        table.string('current_grade', 5).defaultTo('N/A');
        table.string('final_grade', 5);
        table.enum('status', ['active', 'completed', 'dropped', 'pending']).notNullable().defaultTo('active');
        table.unique(['student_id', 'course_id']);
    });

    await knex.schema.createTable('course_materials', (table) => {
        id(table);
        reference(table, 'course_id', 'courses').notNullable();
        reference(table, 'uploaded_by', 'users', 'SET NULL');
        table.string('title', 255).notNullable();
        table.text('description');
        table.string('file_type', 150);
        table.string('file_url', 500).notNullable();
        table.integer('file_size');
        table.string('category', 50).notNullable().defaultTo('general');
        table.integer('download_count').notNullable().defaultTo(0);
        table.timestamp('created_at').notNullable().defaultTo(knex.fn.now());
    });

    await knex.schema.createTable('assignments', (table) => {
        id(table);
        reference(table, 'course_id', 'courses').notNullable();
        reference(table, 'created_by', 'users', 'SET NULL');
        table.string('title', 255).notNullable();
        table.text('description');
        table.text('instructions');
        table.integer('total_marks').notNullable().defaultTo(100);
        table.timestamp('due_date').notNullable();
        table.boolean('allow_late_submission').notNullable().defaultTo(false);
        table.timestamps(true, true);
    });

    await knex.schema.createTable('submissions', (table) => {
        id(table);
        reference(table, 'assignment_id', 'assignments').notNullable();
        reference(table, 'student_id', 'users').notNullable();
        reference(table, 'graded_by', 'users', 'SET NULL');
        table.text('content');
        table.string('file_url', 500);
        table.decimal('grade', 6, 2);
        table.text('feedback');
        table.boolean('is_late').notNullable().defaultTo(false);
        table.timestamp('submitted_at').notNullable().defaultTo(knex.fn.now());
        table.timestamp('graded_at');
        table.unique(['assignment_id', 'student_id']);
    });

    await knex.schema.createTable('quizzes', (table) => {
        id(table);
        reference(table, 'course_id', 'courses').notNullable();
        reference(table, 'created_by', 'users', 'SET NULL');
        table.string('title', 255).notNullable();
        table.text('description');
        table.text('instructions');
        table.integer('time_limit');
        table.integer('total_questions').notNullable();
        table.integer('total_marks').notNullable();
        table.integer('passing_marks').notNullable().defaultTo(0);
        table.enum('difficulty_level', ['easy', 'medium', 'hard']);
        table.enum('quiz_type', ['practice', 'graded', 'timed']).notNullable().defaultTo('practice');
        table.boolean('is_published').notNullable().defaultTo(false);
        table.timestamp('scheduled_date');
        table.timestamp('due_date');
        table.timestamps(true, true);
    });

    await knex.schema.createTable('questions', (table) => {
        id(table);
        reference(table, 'quiz_id', 'quizzes').notNullable();
        table.enum('question_type', [
            'multiple_choice', 'true_false', 'short_answer', 'essay', 'matching', 'fill_blank',
        ]).notNullable();
        table.text('question_text').notNullable();
        table.jsonb('options');
        table.text('correct_answer').notNullable();
        table.text('explanation');
        table.integer('marks').notNullable().defaultTo(1);
        table.enum('difficulty', ['easy', 'medium', 'hard']);
        table.integer('order_index');
        table.timestamp('created_at').notNullable().defaultTo(knex.fn.now());
    });

    await knex.schema.createTable('quiz_attempts', (table) => {
        id(table);
        reference(table, 'student_id', 'users').notNullable();
        reference(table, 'quiz_id', 'quizzes').notNullable();
        table.timestamp('start_time').notNullable().defaultTo(knex.fn.now());
        table.timestamp('end_time');
        table.integer('total_time');
        table.integer('score').notNullable().defaultTo(0);
        table.decimal('percentage', 5, 2).notNullable().defaultTo(0);
        table.boolean('is_completed').notNullable().defaultTo(false);
        table.jsonb('answers');
        table.string('ip_address', 45);
        table.text('user_agent');
    });

    await knex.schema.createTable('achievements', (table) => {
        id(table);
        table.string('name', 100).notNullable().unique();
        table.text('description');
    });

    await knex.schema.createTable('user_achievements', (table) => {
        id(table);
        reference(table, 'user_id', 'users').notNullable();
        reference(table, 'achievement_id', 'achievements').notNullable();
        table.timestamp('earned_at').notNullable().defaultTo(knex.fn.now());
        table.unique(['user_id', 'achievement_id']);
    });

    await knex.schema.createTable('notifications', (table) => {
        id(table);
        reference(table, 'user_id', 'users').notNullable();
        table.string('title', 200).notNullable();
        table.text('message');
        table.boolean('is_read').notNullable().defaultTo(false);
        table.timestamp('created_at').notNullable().defaultTo(knex.fn.now());
    });

    await knex.schema.createTable('chat_messages', (table) => {
        id(table);
        reference(table, 'user_id', 'users').notNullable();
        table.enum('message_type', ['user', 'ai']).notNullable();
        table.text('message_text').notNullable();
        table.text('context');
        table.timestamp('created_at').notNullable().defaultTo(knex.fn.now());
    });
};

exports.down = async function down(knex) {
    const tables = [
        'chat_messages', 'notifications', 'user_achievements', 'achievements', 'quiz_attempts', 'questions',
        'quizzes', 'submissions', 'assignments', 'course_materials', 'enrollments', 'courses',
    ];
    for (const table of tables) await knex.schema.dropTable(table);
};
