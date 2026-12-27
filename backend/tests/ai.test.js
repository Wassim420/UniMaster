const mockCreate = jest.fn();
jest.mock('openai', () => jest.fn(() => ({ chat: { completions: { create: mockCreate } } })));

const aiService = require('../src/services/aiService');

const reply = (content) => ({ choices: [{ message: { content } }], usage: { total_tokens: 12 } });
const user = { first_name: 'A', last_name: 'B', role: 'student' };

beforeAll(() => { process.env.OPENAI_API_KEY = 'test'; });

test('returns the assistant text and token count', async () => {
    mockCreate.mockResolvedValueOnce(reply('Hi A'));
    const result = await aiService.generateResponse('Hello', null, user);
    expect(result).toMatchObject({ text: 'Hi A', metadata: { tokens_used: 12 } });
    expect(mockCreate.mock.calls[0][0].messages.at(-1)).toEqual({ role: 'user', content: 'Hello' });
});

test('summaries come with key points', async () => {
    mockCreate.mockResolvedValueOnce(reply('Short')).mockResolvedValueOnce(reply('- one\n\n- two'));
    expect(await aiService.summarizeContent('Long text')).toEqual({ text: 'Short', keyPoints: ['- one', '- two'] });
});

test('reads quiz JSON and essay scores', async () => {
    mockCreate.mockResolvedValueOnce(reply('{"questions":[{"question_text":"Q"}]}'));
    expect((await aiService.generateQuiz('Text')).questions).toHaveLength(1);
    mockCreate.mockResolvedValueOnce(reply('Score: 80/100. Good.'));
    expect((await aiService.gradeEssay('Essay')).score).toBe(80);
});

test('provider failures become a plain error', async () => {
    jest.spyOn(console, 'error').mockImplementation(() => {});
    mockCreate.mockRejectedValueOnce(new Error('secret detail'));
    await expect(aiService.explainTopic('Gravity')).rejects.toThrow('Failed to generate explanation');
});
