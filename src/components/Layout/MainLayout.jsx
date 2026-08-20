import React from 'react';
import { Layout, Typography, Button, Space } from 'antd';
import { UnorderedListOutlined, SettingOutlined } from '@ant-design/icons';
import IncidentDrawer from './IncidentDrawer';

const { Header, Content } = Layout;
const { Title } = Typography;

const MainLayout = ({ children, incidents, onDeleteIncident, onZoomToIncident, onEditIncident, drawerOpen, setDrawerOpen, layoutEditMode, setLayoutEditMode }) => {

    return (
        <Layout style={{ height: '100vh', overflow: 'hidden' }}>
            <Header style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                padding: '0 24px',
                borderBottom: '1px solid #303030'
            }}>
                <Title level={4} style={{ color: 'white', margin: 0 }}>
                    Smart Dynamic Navigation System - Authority Portal
                </Title>
                <Space>
                    <Button 
                        type={layoutEditMode ? 'primary' : 'default'}
                        icon={<SettingOutlined />}
                        onClick={() => setLayoutEditMode(!layoutEditMode)}
                        title={layoutEditMode ? "Save Layout" : "Edit Layout"}
                    >
                        {layoutEditMode ? 'Save Layout' : ''}
                    </Button>
                    <Button 
                        type="primary" 
                        icon={<UnorderedListOutlined />}
                        onClick={() => setDrawerOpen(true)}
                    >
                        View Incidents
                    </Button>
                </Space>
            </Header>
            <Layout>
                <Content style={{ position: 'relative' }}>
                    {children}
                </Content>
            </Layout>

            <IncidentDrawer 
                open={drawerOpen}
                onClose={() => setDrawerOpen(false)}
                incidents={incidents}
                onDeleteIncident={onDeleteIncident}
                onZoomToIncident={onZoomToIncident}
                onEditIncident={onEditIncident}
            />
        </Layout>
    );
};

export default MainLayout;
