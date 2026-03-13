import React, { useEffect, useState } from 'react';
import { Card, CardBody, Col, Container, Input, Label, Row, Button, Form, FormFeedback, Alert, Spinner } from 'reactstrap';
import ParticlesAuth from "./AuthenticationInner/ParticlesAuth";
import '../assets/css/auth.css';

import axiosClient from '../services/axiosClient';

import { useSelector, useDispatch } from "react-redux";

import { Link } from "react-router-dom";
import withRouter from "../components/Common/withRouter";
import * as Yup from "yup";
import { useFormik } from "formik";

import { socialLogin, resetLoginFlag } from "../slices/thunks";

import { createSelector } from 'reselect';

const Login = (props) => {
    const dispatch = useDispatch();

  
    const [loadingAPI, setLoadingAPI] = useState(false); 
    const [errResponse, setErrResponse] = useState(null); 
    const [showPassword, setShowPassword] = useState(false);

    const selectLayoutState = (state) => state;
    const loginpageData = createSelector(
        selectLayoutState,
        (state) => ({
            user: state.Account.user,
            errorMsg: state.Login.errorMsg, 
        })
    );

    const { user, errorMsg } = useSelector(loginpageData);

    useEffect(() => {
        if (user || localStorage.getItem("access_token")) {
            props.router.navigate('/dashboard');
        }
    }, [user, props.router.navigate]);

    const validation = useFormik({
        enableReinitialize: true,

        initialValues: {
            email: "",
            password: "",
        },
        validationSchema: Yup.object({
            email: Yup.string().required("Vui lòng nhập Email"),
            password: Yup.string().required("Vui lòng nhập Mật khẩu"),
        }),

        onSubmit: async (values) => {
            setErrResponse(null);
            setLoadingAPI(true);

            try {
                const res = await axiosClient.post('/auth/login', {
                    email: values.email,
                    password: values.password
                });

                if (res.access_token) {
                    console.log("Login Success");

                    localStorage.setItem("access_token", res.access_token);

                    if (res.user) {
                        localStorage.setItem("authUser", JSON.stringify(res.user));
                    }

                    props.router.navigate('/dashboard');
                } else {
                    setErrResponse("Không nhận được token từ server");
                }
            } catch (err) {
                console.error("Login Failed:", err);
                const message = err.response?.data?.message || "Email hoặc mật khẩu không đúng!";
                setErrResponse(message);
            } finally {
                setLoadingAPI(false);
            }
        }
    });

    const signIn = type => {
        dispatch(socialLogin(type, props.router.navigate));
    };

    const socialResponse = type => {
        signIn(type);
    };


    useEffect(() => {
        if (errorMsg) {
            setTimeout(() => {
                dispatch(resetLoginFlag());
            }, 3000);
        }
    }, [dispatch, errorMsg]);

    document.title = "Đăng nhập | Smart App";

    return (
        <React.Fragment>
            <ParticlesAuth>
                <div className="auth-page-content">
                    <Container>
                        <Row>
                            <Col lg={12}>
                                <div className="text-center mt-sm-5 mb-4 text-white-50">
                                    {/* Logo Place */}
                                </div>
                            </Col>
                        </Row>

                        <Row className="justify-content-center">
                            <Col md={8} lg={6} xl={5}>
                                <Card className="mt-4">
                                    <CardBody className="p-4">
                                        <div className="text-center mt-2">
                                            <h5 className="text-primary">Chào mừng bạn trở lại</h5>
                                            <p className="text-muted">Đăng nhập để sử dụng</p>
                                        </div>

                                        {errResponse ? (<Alert color="danger"> {errResponse} </Alert>) : null}

                                        <div className="p-2 mt-4">
                                            <Form
                                                onSubmit={(e) => {
                                                    e.preventDefault();
                                                    validation.handleSubmit();
                                                    return false;
                                                }}
                                                action="#">

                                                <div className="mb-3">
                                                    <Label htmlFor="email" className="form-label">Email</Label>
                                                    <Input
                                                        name="email"
                                                        className="form-control"
                                                        placeholder="Nhập email"
                                                        type="email"
                                                        onChange={validation.handleChange}
                                                        onBlur={validation.handleBlur}
                                                        value={validation.values.email || ""}
                                                        invalid={
                                                            validation.touched.email && validation.errors.email ? true : false
                                                        }
                                                    />
                                                    {validation.touched.email && validation.errors.email ? (
                                                        <FormFeedback type="invalid">{validation.errors.email}</FormFeedback>
                                                    ) : null}
                                                </div>

                                                <div className="mb-3">
                                                    <div className="float-end">
                                                        <Link to="/forgot-password" className="text-muted">Quên mật khẩu?</Link>
                                                    </div>
                                                    <Label className="form-label" htmlFor="password-input">Mật khẩu</Label>
                                                    <div className="position-relative auth-pass-inputgroup mb-3">
                                                        <Input
                                                            name="password"
                                                            value={validation.values.password || ""}
                                                            type={showPassword ? "text" : "password"}
                                                            className="form-control pe-5"
                                                            placeholder="Nhập mật khẩu"
                                                            onChange={validation.handleChange}
                                                            onBlur={validation.handleBlur}
                                                            invalid={
                                                                validation.touched.password && validation.errors.password ? true : false
                                                            }
                                                        />
                                                        {validation.touched.password && validation.errors.password ? (
                                                            <FormFeedback type="invalid">{validation.errors.password}</FormFeedback>
                                                        ) : null}
                                                        <button className="btn btn-link position-absolute end-0 top-0 text-decoration-none text-muted shadow-none" onClick={() => setShowPassword(!showPassword)} type="button" id="password-addon"><i className="ri-eye-fill align-middle"></i></button>
                                                    </div>
                                                </div>

                                                <div className="form-check">
                                                    <Input className="form-check-input" type="checkbox" value="" id="auth-remember-check" />
                                                    <Label className="form-check-label" htmlFor="auth-remember-check">Nhớ đăng nhập</Label>
                                                </div>

                                                <div className="mt-4">
                                                    <Button color="success" disabled={loadingAPI} className="btn btn-success w-100 d-flex justify-content-center align-items-center" type="submit">
                                                        {loadingAPI ? <Spinner size="sm" className='me-2'> Loading... </Spinner> : null}
                                                        Đăng nhập
                                                    </Button>
                                                </div>
                                            </Form>
                                        </div>
                                    </CardBody>
                                </Card>
                            </Col>
                        </Row>
                    </Container>
                </div>
            </ParticlesAuth>
        </React.Fragment>
    );
};

export default withRouter(Login);