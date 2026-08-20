import React from 'react';
import { Form, Input, Radio, TimePicker } from 'antd';

const { TextArea } = Input;

const RailwayGateForm = () => {
    return (
        <>
            <Form.Item
                name="gateStatus"
                label="Gate Status"
                initialValue="open"
                rules={[{ required: true, message: 'Please select gate status!' }]}
            >
                <Radio.Group buttonStyle="solid">
                    <Radio.Button value="open">Open</Radio.Button>
                    <Radio.Button value="closed">Closed</Radio.Button>
                </Radio.Group>
            </Form.Item>

            <Form.Item
                name="arrivalTime"
                label="Estimated Train Arrival Time"
            >
                <TimePicker format="HH:mm" style={{ width: '100%' }} />
            </Form.Item>

            <Form.Item
                name="description"
                label="Description / Additional Info"
            >
                <TextArea rows={2} placeholder="e.g. Express train passing through..." />
            </Form.Item>
        </>
    );
};

export default RailwayGateForm;
