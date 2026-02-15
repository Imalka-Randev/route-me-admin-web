import React from 'react';
import { Form, Input, Select } from 'antd';

const { Option } = Select;

const StandardIncidentForm = () => {
    return (
        <>
            <Form.Item
                name="reason"
                label="Reason"
                rules={[{ required: true, message: 'Please input the reason!' }]}
            >
                <Input placeholder="e.g. Construction work, Tree fallen" />
            </Form.Item>

            <Form.Item
                name="duration"
                label="Estimated Duration"
            >
                <Input placeholder="e.g. 2 hours, 3 days" />
            </Form.Item>

            <Form.Item
                name="severity"
                label="Severity"
                rules={[{ required: true, message: 'Please select severity!' }]}
            >
                <Select>
                    <Option value="low">Low</Option>
                    <Option value="medium">Medium</Option>
                    <Option value="high">High</Option>
                </Select>
            </Form.Item>
        </>
    );
};

export default StandardIncidentForm;
