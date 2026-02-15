import React from 'react';
import { Form, Input } from 'antd';

const { TextArea } = Input;

const DangerAreaForm = () => {
    return (
        <>
            <Form.Item
                name="reason"
                label="Reason"
                rules={[{ required: true, message: 'Please input the reason!' }]}
            >
                <Input placeholder="e.g. Robbers active, Danger mountain ahead" />
            </Form.Item>

            <Form.Item
                name="warningMessage"
                label="Voice Warning Message"
                rules={[{ required: true, message: 'Please input the warning message for users!' }]}
                extra="This message will be spoken to the user when they enter the area."
            >
                <TextArea rows={3} placeholder="e.g. Warning. Robbers are active in this area. Please be careful." />
            </Form.Item>
        </>
    );
};

export default DangerAreaForm;
